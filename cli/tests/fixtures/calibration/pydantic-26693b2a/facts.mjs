/**
 * The calibration questions and the key facts a correct answer must contain (dev-platform XSPEC-500 R2).
 *
 * Questions: dev-platform XSPEC-499 appendix D, H1 to H6, word for word. They were fixed and committed before the first
 * run of XSPEC-499 and may not be reworded. Library under test: pydantic, commit `26693b2a`.
 *
 * XSPEC-499 judged the answers with two language models. Here a program decides: the verifier (`check-answer.mjs`) reads
 * the answer the model gave and passes it only when
 *   - every fact in `facts` is found in it (a fact is found when any one of its `any` alternatives matches), and
 *   - no pattern in `forbidden` (a specific wrong claim) matches.
 * No model reads the answer.
 *
 * `any` alternatives: a string matches as a whole identifier (so `generate_schema` is NOT found inside
 * `_generate_schema_inner`), ignoring case, backticks and `*`; `{ re }` is a regular expression (flags `i`).
 *
 * `source` says where in the pinned commit the fact comes from: file, line range, and a literal `anchor` that must
 * appear in those lines. `verify-source.mjs --repo <pydantic checkout>` re-reads them, so a fact whose source moved or
 * was misread is found by a program, not by trusting this file. Paths are relative to the repository root.
 *
 * Every question is graded all-or-nothing: one missing fact fails the run. (XSPEC-499 graded the share of facts found;
 * the thresholds of `uds calibrate` were set against that share. See docs/SKILL-CAPABILITY-LAYERS.md section 6: they need
 * a ruling before a real run.)
 *
 * NOT CHECKED. XSPEC-499 appendix D lists 26 key-fact items for these six questions; the facts below split some of them
 * (35 facts in all) and leave out what the question text does not ask for, or what a correct answer words in too many
 * ways to match by program:
 *   H1  the V1-model branch of the `__get_validators__` path (a warning that mixing V1 and V2 is unsupported).
 *   H2  the public API of each caller except `@validate_call` (`TypeAdapter`; defining a `BaseModel` subclass or
 *       `model_rebuild`; `pydantic.dataclasses`), which the question asks for; the file of each caller.
 *   H3  the file of each caller other than `json_schema.py`; `TypeAdapter.json_schemas` as the second multi-model API
 *       (only `models_json_schema` has to be named; naming either as a caller of `generate` is a forbidden claim).
 *   H4  appendix D item 5, "`TypeAdapter.rebuild` also re-enters `_init_core_attrs`" (the question asks for the chain that
 *       builds the validator and serializer, not for the rebuild path); `TypeAdapter.__init__` itself; the files of
 *       `generate_schema`, `clean_schema` and `_init_core_attrs`.
 *   H5  the file of each caller.
 *   H6  the call `generate_schema(cls)` inside `complete_model_class` (only that function has to be named).
 * What a model gets right or wrong there changes no score: this set measures the rest.
 */

export const REPO = 'https://github.com/pydantic/pydantic';
export const COMMIT = '26693b2a9bc361deed440a2b317895f35620eb01';

const GS = 'pydantic/_internal/_generate_schema.py';
const MC = 'pydantic/_internal/_model_construction.py';
const TA = 'pydantic/type_adapter.py';
const JS = 'pydantic/json_schema.py';

/** A source reference: one line range of one file and the literal text that must be in it. */
const at = (file, line, anchor, lastLine = line) => ({ file, lines: [line, lastLine], anchor });

export const QUESTIONS = [
  {
    id: 'H1',
    kind: 'dynamic dispatch (the hook is fetched with getattr, so searching for its call finds nothing)',
    prompt:
      "During core-schema generation, where does pydantic look up a type's custom `__get_pydantic_core_schema__` hook? Name the method, its file, the methods that call it, and what it does for `BaseModel` and for types that only define `__get_validators__`.",
    facts: [
      {
        id: 'H1-1',
        says: 'the lookup is the method GenerateSchema._generate_schema_from_get_schema_method',
        source: [at(GS, 985, 'def _generate_schema_from_get_schema_method')],
        any: ['_generate_schema_from_get_schema_method'],
      },
      {
        id: 'H1-2',
        says: 'it is in _internal/_generate_schema.py',
        source: [at(GS, 985, 'def _generate_schema_from_get_schema_method')],
        any: ['_generate_schema.py'],
      },
      {
        id: 'H1-3',
        says: 'the hook is fetched dynamically with getattr',
        source: [at(GS, 988, "getattr(obj, '__get_pydantic_core_schema__', None)")],
        any: ['getattr'],
      },
      {
        id: 'H1-4',
        says: 'caller: generate_schema',
        source: [at(GS, 794, 'def generate_schema('), at(GS, 823, 'self._generate_schema_from_get_schema_method(obj, obj)')],
        any: ['generate_schema'],
      },
      {
        id: 'H1-5',
        says: 'caller: _match_generic_type',
        source: [at(GS, 1197, 'def _match_generic_type('), at(GS, 1211, 'self._generate_schema_from_get_schema_method(origin, obj)')],
        any: ['_match_generic_type'],
      },
      {
        id: 'H1-6',
        says: 'caller: _apply_annotations (through its inner handler)',
        source: [at(GS, 2276, 'def _apply_annotations('), at(GS, 2299, 'self._generate_schema_from_get_schema_method(obj, source_type)')],
        any: ['_apply_annotations'],
      },
      {
        id: 'H1-7',
        says: "BaseModel's own (deprecated) __get_pydantic_core_schema__ is skipped, not called",
        source: [at(GS, 992, "BaseModel.__get_pydantic_core_schema__ is defined for backwards compatibility", 997), at(GS, 997, 'is not BaseModel_.__get_pydantic_core_schema__.__func__')],
        any: [
          {
            re: String.raw`basemodel[\s\S]{0,250}?(skip|not (actually )?(call|invok)|never (call|invok)|isn'?t (actually )?(call|invok)|is not (actually )?(called|invoked)|ignor|bypass|don'?t (actually )?call|doesn'?t (actually )?call|excluded)|(skip|ignor|bypass)[\s\S]{0,120}basemodel`,
          },
        ],
      },
      {
        id: 'H1-8',
        says: 'for a type with only __get_validators__ it emits a deprecation warning',
        source: [at(GS, 1026, "getattr(obj, '__get_validators__', None)", 1037), at(GS, 1036, '`__get_validators__` is deprecated and will be removed')],
        any: [{ re: String.raw`__get_validators__[\s\S]{0,200}deprecat|deprecat[\s\S]{0,200}__get_validators__` }],
      },
      {
        id: 'H1-9',
        says: 'and it builds a chain_schema from the validators',
        source: [at(GS, 1039, 'core_schema.chain_schema(')],
        any: ['chain_schema'],
      },
    ],
    forbidden: [
      {
        id: 'H1-X1',
        says: "claims BaseModel's own __get_pydantic_core_schema__ is called during schema generation",
        source: [at(GS, 992, "BaseModel.__get_pydantic_core_schema__ is defined for backwards compatibility", 997)],
        // the subject is BaseModel's own hook, and the clause ends at ; : or a full stop ("it is skipped; otherwise it is called" is not this claim)
        re: String.raw`basemodel(?:\.|'s\s+(?:own\s+)?(?:deprecated\s+)?(?:hook\s+|method\s+)?)__get_pydantic_core_schema__(?:\(\))?[^.;:\n]{0,40}\b(is|gets|are)\s+(then\s+|also\s+|actually\s+)?(called|invoked)`,
      },
    ],
  },
  {
    id: 'H2',
    kind: 'multi-level impact (who reaches clean_schema, and through which public API)',
    prompt:
      'Which functions call `GenerateSchema.clean_schema`, and through which public pydantic API does a user reach each of them?',
    facts: [
      {
        id: 'H2-1',
        says: 'TypeAdapter._init_core_attrs (type_adapter.py), reached through TypeAdapter',
        source: [at(TA, 227, 'def _init_core_attrs('), at(TA, 278, 'schema_generator.clean_schema(core_schema)')],
        any: ['_init_core_attrs'],
      },
      {
        id: 'H2-2',
        says: 'ValidateCallWrapper._create_validators (_internal/_validate_call.py)',
        source: [at('pydantic/_internal/_validate_call.py', 92, 'def _create_validators('), at('pydantic/_internal/_validate_call.py', 94, 'gen_schema.clean_schema(')],
        any: ['_create_validators'],
      },
      {
        id: 'H2-3',
        says: '...which a user reaches through the @validate_call decorator',
        source: [at('pydantic/validate_call_decorator.py', 113, '_validate_call.ValidateCallWrapper(')],
        any: ['validate_call'],
      },
      {
        id: 'H2-4',
        says: 'complete_model_class (_internal/_model_construction.py), reached by defining a BaseModel subclass or model_rebuild',
        source: [at(MC, 561, 'def complete_model_class('), at(MC, 638, 'gen_schema.clean_schema(schema)')],
        any: ['complete_model_class'],
      },
      {
        id: 'H2-5',
        says: 'complete_dataclass (_internal/_dataclasses.py), reached through pydantic.dataclasses',
        source: [at('pydantic/_internal/_dataclasses.py', 85, 'def complete_dataclass('), at('pydantic/_internal/_dataclasses.py', 175, 'gen_schema.clean_schema(schema)')],
        any: ['complete_dataclass'],
      },
      {
        id: 'H2-6',
        says: 'generate_arguments_schema (experimental/arguments_schema.py)',
        source: [at('pydantic/experimental/arguments_schema.py', 14, 'def generate_arguments_schema('), at('pydantic/experimental/arguments_schema.py', 44, 'generate_schema.clean_schema(schema)')],
        any: ['generate_arguments_schema'],
      },
    ],
    forbidden: [],
  },
  {
    id: 'H3',
    kind: 'same-name ambiguity (`generate` is a common word)',
    prompt:
      'Which functions call `GenerateJsonSchema.generate` (the single-schema entry point in `json_schema.py`), and which public APIs lead to each? Do the multi-model APIs use it?',
    facts: [
      {
        id: 'H3-1',
        says: 'the module-level function model_json_schema in json_schema.py calls it',
        source: [at(JS, 2733, 'def model_json_schema('), at(JS, 2779, 'schema_generator_instance.generate(cls.__pydantic_core_schema__')],
        // `BaseModel.model_json_schema` is the method (H3-2), not this module-level function
        any: [{ re: String.raw`(?<!basemodel\.)(?<![A-Za-z0-9_])model_json_schema(?![A-Za-z0-9_])` }],
      },
      {
        id: 'H3-2',
        says: 'it is entered from BaseModel.model_json_schema (main.py)',
        source: [at('pydantic/main.py', 607, 'def model_json_schema('), at('pydantic/main.py', 638, 'return model_json_schema(')],
        any: [{ re: String.raw`basemodel\.model_json_schema|basemodel[^\n]{0,60}model_json_schema|model_json_schema[^\n]{0,60}basemodel|basemodel[^\n]{0,80}main\.py|main\.py[^\n]{0,80}basemodel` }],
      },
      {
        id: 'H3-3',
        says: 'TypeAdapter.json_schema calls it',
        source: [at(TA, 670, 'def json_schema('), at(TA, 710, 'schema_generator_instance.generate(self.core_schema')],
        any: [{ re: String.raw`typeadapter\.json_schema(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])json_schema(?![A-Za-z0-9_])(?!\.py)[^\n]{0,60}typeadapter|typeadapter[^\n]{0,60}(?<![A-Za-z0-9_])json_schema(?![A-Za-z0-9_])(?!\.py)` }],
      },
      {
        id: 'H3-4',
        says: 'the multi-model API models_json_schema is named as one that does not use it',
        source: [at(JS, 2782, 'def models_json_schema('), at(JS, 2828, 'instance.generate_definitions(inputs)')],
        any: ['models_json_schema'],
      },
      {
        id: 'H3-5',
        says: 'the multi-model APIs go through generate_definitions instead',
        source: [at(JS, 354, 'def generate_definitions('), at(JS, 2828, 'instance.generate_definitions(inputs)'), at(TA, 770, 'schema_generator_instance.generate_definitions(inputs_)')],
        any: ['generate_definitions'],
      },
    ],
    forbidden: [
      {
        id: 'H3-X1',
        says: 'claims models_json_schema or TypeAdapter.json_schemas call GenerateJsonSchema.generate',
        source: [at(JS, 2828, 'instance.generate_definitions(inputs)'), at(TA, 770, 'schema_generator_instance.generate_definitions(inputs_)')],
        re: String.raw`(models_json_schema|json_schemas)(?:(?!\bnot\b|n't|\bnever\b|\binstead\b|\bno\b)[^.\n]){0,70}\b(calls?|uses?|invokes?|goes through|delegates to)\s+(the\s+)?(GenerateJsonSchema\.)?generate(?![A-Za-z0-9_])`,
      },
    ],
  },
  {
    id: 'H4',
    kind: 'cross-file flow (what TypeAdapter(SomeType) runs to build its validator and serializer)',
    prompt:
      'When a user creates `TypeAdapter(SomeType)`, what is the chain of calls that builds its validator and serializer? Name each function or class and its file.',
    facts: [
      {
        id: 'H4-1',
        says: 'TypeAdapter.__init__ calls TypeAdapter._init_core_attrs (type_adapter.py)',
        source: [at(TA, 160, 'def __init__('), at(TA, 208, 'self._init_core_attrs('), at(TA, 227, 'def _init_core_attrs(')],
        any: ['_init_core_attrs'],
      },
      {
        id: 'H4-2',
        says: 'GenerateSchema.generate_schema builds the core schema',
        source: [at(TA, 270, 'schema_generator.generate_schema(self._type)')],
        any: ['generate_schema'],
      },
      {
        id: 'H4-3',
        says: 'GenerateSchema.clean_schema finalizes it',
        source: [at(TA, 278, 'schema_generator.clean_schema(core_schema)')],
        any: ['clean_schema'],
      },
      {
        id: 'H4-4',
        says: 'the validator is made by create_schema_validator',
        source: [at(TA, 285, 'self.validator = create_schema_validator(')],
        any: ['create_schema_validator'],
      },
      {
        id: 'H4-5',
        says: 'the create_schema_validator function lives in plugin/_schema_validator.py',
        source: [at('pydantic/plugin/_schema_validator.py', 22, 'def create_schema_validator(')],
        any: ['_schema_validator.py', '_schema_validator'],
      },
      {
        id: 'H4-6',
        says: 'the serializer is a SchemaSerializer',
        source: [at(TA, 294, 'self.serializer = SchemaSerializer(')],
        any: ['SchemaSerializer'],
      },
    ],
    forbidden: [],
  },
  {
    id: 'H5',
    kind: 'same-name ambiguity (seven `build` definitions; DecoratorInfos.build is not Decorator.build)',
    prompt:
      'Which functions call `DecoratorInfos.build` in `_internal/_decorators.py` (not the URL `build` methods in `networks.py`, and not `Decorator.build`)?',
    facts: [
      {
        id: 'H5-1',
        says: 'ModelMetaclass.__new__ (_internal/_model_construction.py)',
        source: [at(MC, 88, 'class ModelMetaclass'), at(MC, 89, 'def __new__('), at(MC, 150, 'DecoratorInfos.build(cls, replace_wrapped_methods=True)')],
        any: ['ModelMetaclass'],
      },
      {
        id: 'H5-2',
        says: 'the inner function create_dataclass inside dataclass (dataclasses.py)',
        source: [at('pydantic/dataclasses.py', 120, 'def create_dataclass('), at('pydantic/dataclasses.py', 153, '_decorators.DecoratorInfos.build(cls, replace_wrapped_methods=True)')],
        any: ['create_dataclass'],
      },
      {
        id: 'H5-3',
        says: 'GenerateSchema._typed_dict_schema (_internal/_generate_schema.py)',
        source: [at(GS, 1423, 'def _typed_dict_schema('), at(GS, 1467, 'DecoratorInfos.build(typed_dict_cls, replace_wrapped_methods=False)')],
        any: ['_typed_dict_schema'],
      },
      {
        id: 'H5-4',
        says: 'GenerateSchema._dataclass_schema (_internal/_generate_schema.py)',
        source: [at(GS, 1900, 'def _dataclass_schema('), at(GS, 1975, 'DecoratorInfos.build(dataclass, replace_wrapped_methods=False)')],
        any: ['_dataclass_schema'],
      },
    ],
    forbidden: [],
  },
  {
    id: 'H6',
    kind: 'multi-level chain plus a callback (the method is also handed out as an argument, so searching for the call misses it)',
    prompt:
      'How is `GenerateSchema._model_schema` reached? Name the method that calls it directly, the methods that call that one, where that method is also handed over as a callback, and which function starts this when a model class is completed.',
    facts: [
      {
        id: 'H6-1',
        says: 'the direct caller is _generate_schema_inner',
        source: [at(GS, 1098, 'def _generate_schema_inner('), at(GS, 1127, 'return self._model_schema(obj)')],
        // named together with _model_schema: the other statements about _generate_schema_inner (its callers) do not count
        any: [{ re: String.raw`(?<![A-Za-z0-9_])_generate_schema_inner(?![A-Za-z0-9_])[\s\S]{0,150}(?<![A-Za-z0-9_])_model_schema(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])_model_schema(?![A-Za-z0-9_])[\s\S]{0,150}(?<![A-Za-z0-9_])_generate_schema_inner(?![A-Za-z0-9_])` }],
      },
      {
        id: 'H6-2',
        says: 'generate_schema calls _generate_schema_inner',
        source: [at(GS, 794, 'def generate_schema('), at(GS, 826, 'schema = self._generate_schema_inner(obj, origin)')],
        any: ['generate_schema'],
      },
      {
        id: 'H6-3',
        says: '_apply_annotations calls _generate_schema_inner',
        source: [at(GS, 2276, 'def _apply_annotations('), at(GS, 2302, 'schema = self._generate_schema_inner(obj, origin)')],
        any: ['_apply_annotations'],
      },
      {
        id: 'H6-4',
        says: 'it is also passed as a callback in _generate_schema_from_get_schema_method (CallbackGetCoreSchemaHandler)',
        source: [at(GS, 985, 'def _generate_schema_from_get_schema_method'), at(GS, 1013, 'CallbackGetCoreSchemaHandler(self._generate_schema_inner')],
        any: ['CallbackGetCoreSchemaHandler', '_generate_schema_from_get_schema_method'],
      },
      {
        id: 'H6-5',
        says: 'complete_model_class starts it when a model class is completed',
        source: [at(MC, 561, 'def complete_model_class('), at(MC, 628, 'schema = gen_schema.generate_schema(cls)')],
        any: ['complete_model_class'],
      },
    ],
    forbidden: [
      {
        id: 'H6-X1',
        says: 'claims generate_schema calls _model_schema directly',
        source: [at(GS, 826, 'schema = self._generate_schema_inner(obj, origin)'), at(GS, 1127, 'return self._model_schema(obj)')],
        re: String.raw`(?<![A-Za-z0-9_])generate_schema(?![A-Za-z0-9_])(?:\(\))?(?:(?!\bnot\b|n't|\bnever\b|\binstead\b|\bno\b)[^.\n]){0,30}\b(directly\s+)?calls?\s+(\w+\.)?_model_schema(?![A-Za-z0-9_])`,
      },
    ],
  },
];
