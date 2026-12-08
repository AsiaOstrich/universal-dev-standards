/**
 * Hand-written answers for testing the verifier (no model wrote any of them).
 *
 * `statements[factId]` is the one sentence that carries that fact, written the way a model would write it and worded
 * to carry only its own fact. The tests build three kinds of answer from them:
 *   - the full answer: every statement. It must pass.
 *   - an answer without one statement, for each fact in turn. It looks right and lacks one key fact: it must fail,
 *     which proves that fact is really checked (a fact nobody tests could be dropped from the verifier unnoticed).
 *   - `lookalike`: a fluent, confident answer of the kind a weaker model gives, wrong about the heart of the question.
 *     It must fail.
 * `contradiction` (where the question has forbidden claims) is the full answer plus one specific wrong claim: it must
 * fail although every key fact is in it.
 */

export const ANSWERS = {
  H1: {
    statements: {
      'H1-1': 'The lookup is done by the method `GenerateSchema._generate_schema_from_get_schema_method`.',
      'H1-2': 'It sits in `pydantic/_internal/_generate_schema.py`.',
      'H1-3': 'It fetches the hook dynamically with `getattr(obj, "__get_pydantic_core_schema__", None)`, so there is no ordinary call to find.',
      'H1-4': 'It is called from `generate_schema`.',
      'H1-5': 'It is also called from `_match_generic_type`.',
      'H1-6': 'And it is called from `_apply_annotations`, through its inner handler.',
      'H1-7': 'For `BaseModel` its own deprecated `__get_pydantic_core_schema__` is skipped: it is kept for backwards compatibility but the generator does not call it.',
      'H1-8': 'A type that only defines `__get_validators__` gets a deprecation warning.',
      'H1-9': 'Its validators are then combined into a `chain_schema`.',
    },
    lookalike:
      'pydantic looks the hook up in `BaseModel.__get_pydantic_core_schema__` in `main.py`. A custom type overrides this classmethod and `GenerateSchema` simply calls it while building the schema. For `BaseModel` the schema comes from its fields. Types that only define `__get_validators__` are the V1 style and are no longer supported, so they raise an error.',
    contradiction:
      'Also note that `BaseModel.__get_pydantic_core_schema__` is called by the generator for every model, in addition to the lookup above.',
  },
  H2: {
    statements: {
      'H2-1': '`TypeAdapter._init_core_attrs` in `type_adapter.py` calls it, so you reach it by creating a `TypeAdapter`.',
      'H2-2': '`ValidateCallWrapper._create_validators` in `_internal/_validate_call.py` calls it.',
      'H2-3': 'A user reaches that through the `@validate_call` decorator.',
      'H2-4': '`complete_model_class` in `_internal/_model_construction.py` calls it, reached by defining a `BaseModel` subclass or by `model_rebuild`.',
      'H2-5': '`complete_dataclass` in `_internal/_dataclasses.py` calls it, reached through `pydantic.dataclasses.dataclass`.',
      'H2-6': '`generate_arguments_schema` in `experimental/arguments_schema.py` calls it as well.',
    },
    lookalike:
      '`clean_schema` is called from `TypeAdapter._init_core_attrs`, from `complete_model_class` when a `BaseModel` subclass is defined, and from the dataclass machinery in `pydantic.dataclasses`. Those are the public ways in: `TypeAdapter`, `BaseModel` and `dataclass`. Function validation does not need it.',
  },
  H3: {
    statements: {
      'H3-1': 'The module-level function `model_json_schema` in `json_schema.py` calls it.',
      'H3-2': 'The public way in is `BaseModel.model_json_schema` in `main.py`.',
      'H3-3': '`TypeAdapter.json_schema` also calls it.',
      'H3-4': 'The multi-model APIs, `models_json_schema` and `TypeAdapter.json_schemas`, do not call it.',
      'H3-5': 'They go through `generate_definitions` instead.',
    },
    lookalike:
      '`GenerateJsonSchema.generate` is called by `BaseModel.model_json_schema` and by `TypeAdapter.json_schema`. The multi-model helpers reuse the same single-schema generator for every model they are given, so they use it too.',
    contradiction: 'In short, `models_json_schema` calls `GenerateJsonSchema.generate` once per model as well.',
  },
  H4: {
    statements: {
      'H4-1': '`TypeAdapter.__init__` calls `TypeAdapter._init_core_attrs` in `type_adapter.py`.',
      'H4-2': 'That uses `GenerateSchema.generate_schema` to build the core schema.',
      'H4-3': 'Then `GenerateSchema.clean_schema` finalizes it.',
      'H4-4': 'The validator is created by `create_schema_validator`.',
      'H4-5': 'That function is defined in `plugin/_schema_validator.py`.',
      'H4-6': 'The serializer is a `SchemaSerializer` built from the same core schema.',
    },
    lookalike:
      '`TypeAdapter.__init__` calls `TypeAdapter._init_core_attrs`, which asks `GenerateSchema` for the core schema and then builds a `SchemaValidator` and a `SchemaSerializer` from it directly, all inside `type_adapter.py`.',
  },
  H5: {
    statements: {
      'H5-1': '`ModelMetaclass.__new__` in `_internal/_model_construction.py` calls it when a model class is created.',
      'H5-2': 'The inner function `create_dataclass` inside `dataclass` in `dataclasses.py` calls it.',
      'H5-3': '`GenerateSchema._typed_dict_schema` in `_internal/_generate_schema.py` calls it for TypedDicts.',
      'H5-4': '`GenerateSchema._dataclass_schema` in the same file calls it for dataclasses.',
    },
    lookalike:
      '`DecoratorInfos.build` is called by `ModelMetaclass.__new__` when a model class is created, by `GenerateSchema._typed_dict_schema`, by `GenerateSchema._dataclass_schema`, and by the `dataclass` decorator in `dataclasses.py` which applies it to the decorated class.',
  },
  H6: {
    statements: {
      'H6-1': '`_model_schema` is called directly by `GenerateSchema._generate_schema_inner`.',
      'H6-2': '`_generate_schema_inner` is called by `generate_schema`.',
      'H6-3': 'It is also called by `_apply_annotations`.',
      'H6-4': 'The method is also handed over as a callback: `_generate_schema_from_get_schema_method` passes `self._generate_schema_inner` to `CallbackGetCoreSchemaHandler`.',
      'H6-5': 'When a model class is completed, `complete_model_class` creates the `GenerateSchema` and starts it.',
    },
    lookalike:
      '`_model_schema` is called from `GenerateSchema._generate_schema_inner`, which is called from `generate_schema` and from `_apply_annotations`. Model classes start the process when they are completed.',
    contradiction: 'To be precise, `generate_schema` calls `_model_schema` directly for any model class.',
  },
};

/**
 * Correct answers worded differently from the full one above: a list, arrows, a bare names-only sentence, no file names
 * where the question does not need them, "A is skipped; otherwise it is called" next to a correct claim. Each must pass: a
 * verifier that only accepts the wording of its author would fail good models for how they write, not for what they know.
 * Two per question; the tests give a model the first for every question, then the second.
 */
export const ALTERNATES = {
  H1: [
    'The method is `GenerateSchema._generate_schema_from_get_schema_method` in `_internal/_generate_schema.py`. It does `getattr(obj, "__get_pydantic_core_schema__", None)`. Callers: `generate_schema`, `_match_generic_type`, `_apply_annotations`. If the hook is `BaseModel.__get_pydantic_core_schema__` it is skipped; otherwise it is called with the source type and a handler. A type with only `__get_validators__` gets a deprecation warning and a `chain_schema`.',
    '- Lookup: `_generate_schema_from_get_schema_method` (pydantic/_internal/_generate_schema.py), through `getattr`\n- Called from: `generate_schema()`, `_match_generic_type()`, `_apply_annotations()`\n- BaseModel: its inherited `__get_pydantic_core_schema__` is ignored (a backwards-compatibility shim)\n- Types with only `__get_validators__`: `__get_validators__` is deprecated, so a warning is emitted, and the validators are wrapped in a `chain_schema`',
  ],
  H2: [
    '`clean_schema` is called by:\n1. `TypeAdapter._init_core_attrs` (type_adapter.py)\n2. `ValidateCallWrapper._create_validators` (_internal/_validate_call.py), via `@validate_call`\n3. `complete_model_class` (_internal/_model_construction.py), when a BaseModel subclass is created or `model_rebuild` runs\n4. `complete_dataclass` (_internal/_dataclasses.py), for `pydantic.dataclasses`\n5. `generate_arguments_schema` (experimental/arguments_schema.py)',
    'Five places: `_init_core_attrs` on TypeAdapter; the validate_call machinery (`ValidateCallWrapper._create_validators`); `complete_model_class` for models; `complete_dataclass` for dataclasses; and the experimental `generate_arguments_schema`.',
  ],
  H3: [
    'The module function model_json_schema calls generate. The classmethod model_json_schema on BaseModel delegates to it. The json_schema method of TypeAdapter calls generate. The multi-model functions (models_json_schema, json_schemas) do not; they call generate_definitions.',
    '`generate` is invoked from the module-level `model_json_schema()` and from `TypeAdapter.json_schema()`. `BaseModel.model_json_schema()` is the public entry for the first. `models_json_schema()` and `TypeAdapter.json_schemas()` do not use `generate`; they use `generate_definitions`.',
  ],
  H4: [
    'TypeAdapter.__init__ -> TypeAdapter._init_core_attrs (type_adapter.py) -> GenerateSchema.generate_schema, then GenerateSchema.clean_schema (_internal/_generate_schema.py) -> create_schema_validator (plugin/_schema_validator.py) for the validator, and pydantic_core.SchemaSerializer for the serializer.',
    '1. `TypeAdapter.__init__` calls `_init_core_attrs`.\n2. It runs `generate_schema` and `clean_schema` on a `GenerateSchema`.\n3. `create_schema_validator` (in `plugin/_schema_validator.py`) makes the validator.\n4. A `SchemaSerializer` is built from the same schema.',
  ],
  H5: [
    'Callers of DecoratorInfos.build: ModelMetaclass.__new__; the nested create_dataclass inside pydantic.dataclasses.dataclass; GenerateSchema._typed_dict_schema; GenerateSchema._dataclass_schema.',
    '- `ModelMetaclass.__new__` (_model_construction.py)\n- `create_dataclass`, the inner function of `dataclass` (dataclasses.py)\n- `_typed_dict_schema` and `_dataclass_schema` of `GenerateSchema` (_generate_schema.py)',
  ],
  H6: [
    'The chain is: complete_model_class -> generate_schema -> _generate_schema_inner -> _model_schema. _generate_schema_inner calls _model_schema. Also _apply_annotations reaches _generate_schema_inner, and the callback CallbackGetCoreSchemaHandler(self._generate_schema_inner) is created in _generate_schema_from_get_schema_method.',
    'complete_model_class builds a GenerateSchema and calls generate_schema(cls), which calls _generate_schema_inner(obj, origin), which calls self._model_schema(obj). _apply_annotations also calls _generate_schema_inner. The method is passed as a callback: CallbackGetCoreSchemaHandler(self._generate_schema_inner, ...).',
  ],
};
