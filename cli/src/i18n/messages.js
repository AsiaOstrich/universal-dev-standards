/**
 * i18n messages for CLI prompts
 *
 * Supported languages:
 * - en: English (default)
 * - zh-tw: Traditional Chinese
 * - zh-cn: Simplified Chinese
 */

export const messages = {
  en: {
    // Common labels
    recommended: 'Recommended',
    advanced: 'Advanced',
    checkboxHint: '(Space to select, A to toggle all, Enter to confirm)',
    listHint: '(Use arrow keys to select, Enter to confirm)',

    // Update Notice
    updateNotice: {
      header: 'Update available',
      command: 'npm update -g universal-dev-standards (or: yarn global upgrade / pnpm update -g)',
      disableHint: 'Set UDS_NO_UPDATE_CHECK=1 to disable',
      newFeatures: 'The new version has {count} new opt-in feature(s); after upgrading, run `uds check` to see them'
    },

    // XSPEC-537: the opt-in feature registry (`cli/opt-in-features.json`). The words around a row's own sentence.
    optInHints: {
      line: 'ℹ {description} Turn it on: {enable}. Do not ask again: {dismiss} (records the choice in the manifest).',
      defaultOnNote: ' Will be on by default from {version}.',
      registryUnreadable: '! Could not read the list of opt-in features ({error}). New features that are off in this project cannot be listed now; this does not change the result of the command.',
      dismissedRecorded: 'Recorded: this project will not be asked about "{code}" again. Turn it on and the record goes away: {enable}',
      dismissedWouldRecord: 'Would record: this project will not be asked about "{code}" again (--plan writes nothing).',
      dismissUnknown: 'There is no opt-in feature "{code}". Known codes: {codes}',
      dismissNoManifest: 'Could not record the choice: this project has no readable .standards/manifest.json.'
    },

    // Board #77 (XSPEC-516 follow-up): the two ways a file or folder step can fail for a reason that is not a bug -
    // a short-lived lock, or a real permission problem. Used by src/utils/transient-fs.js; {placeholders} are filled there.
    fsErrors: {
      couldNot: {
        copy: 'Could not copy "{source}" to "{path}"',
        createFolder: 'Could not create the folder "{path}"',
        generic: 'Could not {action} "{path}"'
      },
      what: { file: 'file', folder: 'folder' },
      locked: '{lead}: the {what} is locked by another program ({code}). UDS tried {attempts} times over {seconds} s and the lock did not clear. ' +
        'Likely causes: antivirus real-time scanning, the Windows search indexer, a cloud-sync client (OneDrive, Dropbox) or an editor that has the file open. ' +
        'Close whatever is using the file or add the project folder to the antivirus exclusions, then run the command again. (Original error: {original})',
      permissionDenied: '{lead}: permission denied ({code}). This looks like a permission problem rather than a temporary file lock. {tried}{found}' +
        'Check: {check} Fix the permission, then run the command again. (Original error: {original})',
      permissionTried: 'UDS tried {attempts} times over {seconds} s and the error did not change. ',
      permissionFound: 'UDS checked: {reason}. ',
      checkFile: '(1) the file is not marked read-only; (2) your account may read the source and write the file and its folder (owner and permissions; on Windows, the Security tab of the folder); (3) the folder is not on a read-only drive or in a protected location.',
      checkFolder: '(1) the folder, or the folder above it, is not marked read-only; (2) your account may create folders in the parent folder (owner and permissions; on Windows, the Security tab of the parent folder); (3) the parent folder is not on a read-only drive or in a protected location.',
      reasons: {
        sourceUnreadable: 'the source "{source}" cannot be opened for reading ({code})',
        targetUnwritable: '"{path}" cannot be opened for writing ({code}): it is read-only or this account may not write it',
        folderUnwritable: 'a file cannot be created in the folder "{folder}" ({code})',
        folderCannotBeMade: 'a folder cannot be created inside "{folder}" ({code})'
      }
    },
    // XSPEC-458: standards UDS ships that this project does not have
    availableStandards: {
      title: 'Available upstream, not installed ({count})',
      none: 'Available upstream, not installed: none. Every standard UDS installs by default is already in this project.',
      categoryLine: '{category} ({count})',
      installHint: 'Install one: uds update --apply --add-standard <id>   (repeat the flag for several; add --plan to preview first)',
      othersLine: 'Not listed above: {count} more standard(s) in categories `uds init` never installs ({breakdown}). Any of them can still be installed by id with --add-standard.',
      recommendedTitle: 'Recommended core standards, not installed ({count}) — optional: `uds init` does not install them by default',
      recommendedApply: '{count} recommended core standard(s) are not installed ({ids}); they are optional (`uds init` does not install them by default). See them with uds update --plan.',
      checkRecommended: 'Optional: {count} recommended core standard(s) not installed ({ids}) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands',
      frictionRecommended: '{count} recommended core standard(s) not installed (optional)',
      applySummary: '{count} standard(s) UDS ships are not installed in this project (no file was changed for them).',
      applyHint: 'See them: uds update --plan    Install one: uds update --apply --add-standard <id>',
      checkLine: '{count} upstream standard(s) not installed — run `uds update --plan` to see them',
      checkNone: 'Upstream standards not installed: none (counting the standards `uds init` installs by default)',
      addUnknown: 'Unknown standard id "{id}": it is not in the registry. Closest ids:',
      addAlreadyInstalled: '"{id}" is already installed; nothing to add.',
      addOtherMeans: '"{id}" is a {category} entry, not a standard file under .standards/; --add-standard does not install it (language, integration and template choices do).',
      addNoSource: '"{id}" has no source file in this project\'s format ({format}), so it cannot be installed.',
      addNothingDone: 'Nothing was changed. Run `uds update --plan` to see the rest of the plan.',
      addNeedsMode: '--add-standard needs --plan or --apply. Example: uds update --apply --add-standard <id>',
      addCannotCombine: '--add-standard cannot be combined with {flag}.',
      reportHeldBack: 'Nothing to send: the "available standards" finding above is for you to act on, not feedback for the UDS maintainers.',
      frictionStandard: '{count} available standard(s) not installed',
      frictionSuggestion: 'Run `uds update --plan` to see them; install one with `uds update --apply --add-standard <id>`'
    },

    // dev-platform #310: an enforcement hook a standard declares, and whether it is wired in this project
    decisionRecords: {
      askTitle: 'Architecture decision records: how much should each one say about being wrong?',
      levels: {
        off: 'Off: nothing extra is written or checked',
        'hard-to-reverse': 'Hard-to-reverse decisions only: add how it could fail, the strongest objection, and what to check when (extra tokens: not measured yet)',
        every: 'Every decision: the same three, for all of them (extra tokens: not measured yet)'
      },
      defaulted: 'Decision records: hard-to-reverse decisions also state how they could fail, the strongest objection, and when to look back. Extra tokens: not measured yet. Change it: uds config set decisionRecords off|hard-to-reverse|every',
      nowSet: 'Decision records are now set to:',
      badValue: 'decisionRecords must be off, hard-to-reverse or every. Nothing was changed.',
      notInitialized: 'This project has no .standards/manifest.json. Run uds init first. Nothing was changed.',
      unreadable: '.standards/manifest.json cannot be read ({why}). Nothing was changed.',
      notRecorded: 'not chosen yet (uds update asks)',
      head: '[decision-records] {count} new or changed record(s) in docs/adr: {open} thing(s) to look at. This checks only that the items are written, not how good they are.',
      missing: '{file}: not written: {items}',
      badDate: '{file}: "Review on" is not a date: {value} (write YYYY-MM-DD)',
      confirm: '{file}: please confirm. It says easy to reverse, and it mentions "{word}".',
      due: '{file}: due for a look back since {on}. Expected result: {expected}',
      noVerdict: '{file}: the actual result is written, the verdict is not.',
      howToReview: 'Write "Actual result", then "Verdict": As expected, Wrong call, or Right call, bad luck.',
      couldNotLook: '⚠ [decision-records] NOT checked: docs/adr cannot be read ({why})',
      comma: ', ',
      items: {
        reversibility: 'Reversibility (Easy or Hard)',
        cause: 'Most likely cause of failure',
        leadsTo: 'What that leads to',
        objection: 'Strongest objection',
        whyStill: 'Why we still choose this',
        assumptions: 'Assumptions',
        expected: 'Expected result',
        reviewOn: 'Review on'
      }
    },
    endingReport: {
      hint: 'Three-part report: on. A turn that changed files or ran commands must say what was done, whether anything is broken and what you need to do (Claude Code, Codex; English and Traditional Chinese). Turn it off: uds config set threePartReport off',
      turnedOn: 'Three-part report: on. It works from the next turn. This needs the turn-completion hook (uds update --with-hooks).',
      turnedOff: 'Three-part report: off. The ending table is a separate choice (blockerTable) and did not change.',
      badValue: 'threePartReport must be on or off. Nothing was changed.'
    },
    endingTable: {
      hint: 'Ending table: on. A turn that changed files or ran commands must end with a table of who each item waits on (Claude Code, Codex; English and Traditional Chinese). Turn it off: uds config set blockerTable off',
      turnedOn: 'Ending table: on. It works from the next turn. This needs the turn-completion hook (uds update --with-hooks).',
      turnedOff: 'Ending table: off. The check for a next step that was stated and not taken stays on.',
      badValue: 'blockerTable must be on or off. Nothing was changed.',
      unreadable: '.uds/config.json cannot be read ({why}). Nothing was changed.'
    },
    hookWiring: {
      entryLine: '{event}{matcher} -> {script}   (standard: {standard}, severity: {severity})',
      shortLine: '{tool}: {event}{matcher} -> {script}, severity: {severity}',
      planTitle: '    Hooks that would be wired ({count}):',
      applyTitle: '    Hooks wired ({count}):',
      noteAlreadyWired: ' [already wired, not touched]',
      notWiredStandards: '    Not wired: {count} standard(s) that declare a hook are not installed in this project ({standards}). Install one with: uds update --add-standard <id>',
      severityUnknown: 'not declared',
      checkTitle: 'ℹ [hooks] {count} installed standard(s) declare an enforcement hook that is not wired in this project:',
      checkLine: '  - {tool}: {line} — {reason}',
      reasonNoConfig: 'no such entry in {config}',
      reasonNoScript: '{script} is not installed',
      reasonBoth: 'no such entry in {config}, and {script} is not installed',
      checkFix: '  Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.',
      checkAllWired: 'Enforcement hooks declared by installed standards: all {count} wired',
      addHint: 'ℹ {standard} declares an enforcement hook: {hooks}. --add-standard installs the standard file only; the hook is NOT installed, so until it is the standard is an instruction, not enforcement. Install it: uds update --with-hooks   (preview: uds update --plan --with-hooks)'
    },

    // Sweep Command
    sweep: {
      title: 'Auto-Sweep: Code Cleanup',
      description: 'Scanning changed files for debug code and quality issues...',
      scanning: 'Scanning changed files...',
      scanComplete: 'Scan complete',
      summaryTitle: 'Summary',
      filesScanned: 'Files Scanned',
      issuesFound: 'Issues Found',
      issuesFixed: 'Issues Fixed',
      issuesByType: 'Issues by Type',
      fileDetails: 'File Details',
      dryRunHint: 'This was a dry run. Use --fix to apply changes.',
      example: 'Example',
      noIssues: 'No issues found. Your code is clean!',
      reportSaved: 'Report saved to',
      error: 'Sweep failed'
    },

    // Spec Command (Micro-Spec)
    spec: {
      noIntent: 'Error: Please provide an intent description.',
      example: 'Example',
      createTitle: 'Micro-Spec Generation',
      analyzing: 'Analyzing your intent...',
      generating: 'Generating micro-spec...',
      generated: 'Micro-spec generated',
      confirmQuestion: 'How would you like to proceed?',
      confirm: 'Confirm and proceed',
      edit: 'Edit the spec',
      skip: 'Skip (keep as draft)',
      discard: 'Discard',
      confirmed: 'Spec confirmed and ready for implementation!',
      editHint: 'Edit the spec at:',
      confirmLater: 'Run `uds spec confirm <id>` when ready',
      discarded: 'Spec discarded.',
      savedAsDraft: 'Spec saved as draft.',
      autoConfirmed: 'Spec auto-confirmed.',
      savedTo: 'Saved to',
      specId: 'Spec ID',
      error: 'Failed to generate spec',
      listTitle: 'Micro-Specs',
      noSpecs: 'No micro-specs found.',
      statusUnparsed: 'format: SDD (status not parsed)',
      createHint: 'Create one with: uds spec create "your intent"',
      total: 'Total',
      noId: 'Error: Please provide a spec ID.',
      notFound: 'Spec not found: ',
      archived: 'Spec archived successfully.',
      deleteConfirm: 'Are you sure you want to delete this spec?',
      deleteCancelled: 'Delete cancelled.',
      deleted: 'Spec deleted.'
    },

    // Display Language (first prompt - English only since language not yet selected)
    displayLanguage: {
      title: 'Display Language',
      description: 'Select the language for CLI messages and AI Agent instructions',
      question: 'Select display language:',
      choices: {
        en: 'English',
        'zh-tw': '繁體中文 (Traditional Chinese)',
        'zh-cn': '简体中文 (Simplified Chinese)'
      },
      explanations: {
        en: '  → CLI messages and AI Agent instructions will be in English',
        'zh-tw': '  → CLI 訊息和 AI Agent 指示將使用繁體中文',
        'zh-cn': '  → CLI 消息和 AI Agent 指示将使用简体中文'
      }
    },

    // Content Mode
    contentMode: {
      title: 'Content Mode:',
      description: 'Control how much standards content is embedded in AI assistant configuration files',
      description2: '(Affects Claude Code CLAUDE.md, Cursor .cursorrules, Copilot Instructions, etc.)',
      question: 'Select content mode:',
      labels: {
        index: 'Standard',
        minimal: 'Minimal'
      },
      choices: {
        index: 'Summary + task mapping, AI knows when to read which standard',
        minimal: 'File references only, best with Skills'
      },
      explanations: {
        index: [
          '  → Includes rule summaries + MUST/SHOULD task mapping',
          '  → AI can determine "which standard to read for which task"',
          '  → Balance between context usage and compliance'
        ],
        minimal: [
          '  → Only contains .standards/ file list',
          '  → AI needs to actively read standard files',
          '  → Best with Skills (provides real-time guidance)'
        ]
      }
    },

    // Adoption Level
    level: {
      title: 'Adoption Level:',
      description: 'Choose how many standards to adopt, higher levels are more comprehensive',
      question: 'Select adoption level:',
      labels: {
        1: 'Level 1: Starter',
        2: 'Level 2: Professional',
        3: 'Level 3: Complete'
      },
      choices: {
        1: '6 core standards: commit, anti-hallucination, checkin, etc.',
        2: 'Adds testing, Git workflow, error handling - 12 total',
        3: 'Includes versioning, logging, SDD - all 16 standards'
      },
      details: {
        1: [
          '  Includes: commit-message, anti-hallucination, checkin-standards,',
          '            code-review-checklist, changelog, versioning'
        ],
        2: [
          '  Includes all of Level 1, plus:',
          '            testing, git-workflow, error-code, logging, documentation, naming'
        ],
        3: [
          '  Includes all of Level 1+2, plus:',
          '            spec-driven-development, test-completeness, api-design, security'
        ]
      }
    },

    // Standards Format
    format: {
      title: 'Standards Format:',
      description: 'Choose file format for standards, affects AI reading efficiency and human readability',
      question: 'Select standards format:',
      labels: {
        ai: 'Compact',
        human: 'Detailed',
        both: 'Both'
      },
      choices: {
        ai: 'YAML format, fewer tokens, faster AI parsing',
        human: 'Full Markdown with examples, best for team learning',
        both: 'Install both, AI uses YAML, humans use Markdown'
      },
      explanations: {
        ai: '  → Smaller files (~50% tokens), higher AI processing efficiency',
        human: '  → Includes complete examples and explanations, good for new team members',
        both: '  → Double the files, but balances AI efficiency and human readability'
      }
    },

    // Standards Scope
    scope: {
      title: 'Standards Installation:',
      description: 'Choose how many standard files to install in project',
      description2: '(Skills installed, lean installation available)',
      question: 'Select installation scope:',
      labels: {
        minimal: 'Lean',
        full: 'Complete'
      },
      choices: {
        minimal: 'Reference docs only, Skills provide real-time task guidance',
        full: 'Install all standard files, not just relying on Skills'
      },
      explanations: {
        minimal: [
          '  → .standards/ contains only reference files (~6 files)',
          '  → Skills provide real-time guidance when you perform tasks'
        ],
        full: [
          '  → .standards/ contains all standards (~16 files)',
          '  → Can view complete standards even if Skills unavailable',
          '  → Note: More files means more AI context window usage'
        ]
      }
    },

    // Git Workflow
    gitWorkflow: {
      title: 'Git Workflow:',
      description: 'Choose branching strategy, affects team collaboration and release process',
      question: 'Select Git branching strategy:',
      labels: {
        'github-flow': 'GitHub Flow',
        gitflow: 'Gitflow',
        'trunk-based': 'Trunk-Based'
      },
      choices: {
        'github-flow': 'Simple PR workflow, good for continuous deployment',
        gitflow: 'develop/release branches, good for scheduled releases',
        'trunk-based': 'Direct commits to main + feature flags, for mature CI/CD'
      },
      details: {
        'github-flow': [
          '  → main + feature branches, merge via PR',
          '  → Best for: small teams, continuous deployment, web apps'
        ],
        gitflow: [
          '  → main + develop + feature/release/hotfix branches',
          '  → Best for: large projects, scheduled releases, multi-version maintenance'
        ],
        'trunk-based': [
          '  → Develop mainly on main, use feature flags for control',
          '  → Best for: mature CI/CD, high-frequency deployment, senior teams'
        ]
      }
    },

    // Release Mode
    // Prompts of the optional uds.project.yaml step of `uds init` (XSPEC-482 R13: they were English in every language).
    projectContract: {
      confirmCreate: 'Create uds.project.yaml (project command contract)?',
      title: '📋 Project Command Contract (uds.project.yaml)',
      intro1: 'Tell UDS how to run standard commands in this project (language-agnostic).',
      intro2: 'Press Enter to accept a suggestion, or type your own. Leave blank to skip.',
      detected: 'Detected suggestions:',
      alreadyExists: 'uds.project.yaml already exists.',
      keptSections: 'These sections are kept exactly as they are: {sections}.',
      noOtherSections: 'It has no other sections.',
      updateQuestion: 'Update the commands (test, lint, build, security) in the existing uds.project.yaml? {kept}',
      replaceQuestion: 'The existing uds.project.yaml cannot be read as YAML, so none of its content can be kept. Replace the whole file?',
      skippedKeeping: 'Skipped — keeping existing uds.project.yaml',
      commandOptional: '{intent} command (optional):',
      commandDefault: '{intent} command (default: {value}):',
      noneEntered: 'No commands entered — uds.project.yaml not created.',
      updated: '✔ uds.project.yaml updated (other sections kept as they were)',
      created: '✔ uds.project.yaml created',
      path: 'Path: {path}'
    },
    releaseMode: {
      title: 'Release Mode:',
      description: 'Choose release mode, affects how versions are published',
      question: 'Select release mode:',
      choices: {
        'ci-cd': 'CI/CD automatic publishing (GitHub Actions, GitLab CI, etc.)',
        manual: 'Manual packaging and deployment (RC workflow)',
        hybrid: 'CI builds + manual deployment'
      },
      details: {
        'ci-cd': [
          '  → Automatic: push tag → CI builds → publishes',
          '  → Best for: open source, npm/PyPI packages, SaaS'
        ],
        manual: [
          '  → Package → deploy to staging → test → promote to production',
          '  → Best for: on-premise, air-gapped environments, manual QA'
        ],
        hybrid: [
          '  → CI builds artifact, but deployment is manual',
          '  → Best for: regulated industries, multi-stage approval'
        ]
      }
    },

    // Merge Strategy
    mergeStrategy: {
      title: 'Merge Strategy:',
      description: 'Choose merge strategy, affects how Git history is displayed',
      question: 'Select merge strategy:',
      labels: {
        squash: 'Squash',
        'merge-commit': 'Merge Commit',
        'rebase-ff': 'Rebase + FF'
      },
      choices: {
        squash: 'One commit per PR, clean history',
        'merge-commit': 'Preserve full branch history, create merge commit',
        'rebase-ff': 'Linear history, requires rebase, advanced'
      },
      details: {
        squash: [
          '  + Clean history, easy to rollback',
          '  - Loses individual commit details from branch'
        ],
        'merge-commit': [
          '  + Preserves complete development history, traceable',
          '  - More complex history with merge branches'
        ],
        'rebase-ff': [
          '  + Completely linear history, cleanest',
          '  - Team needs to be familiar with rebase operations'
        ]
      }
    },

    // Test Levels
    testLevels: {
      title: 'Test Coverage:',
      description: 'Select test levels to include (test pyramid)',
      description2: 'Percentages are recommended coverage ratios',
      question: 'Select test levels:',
      labels: {
        unit: 'Unit',
        integration: 'Integration',
        system: 'System',
        e2e: 'E2E'
      },
      choices: {
        unit: 'Test individual functions, fast feedback',
        integration: 'Test component interactions, API calls',
        system: 'Test complete system behavior',
        e2e: 'Test user workflows (through UI)'
      },
      pyramid: [
        '  Test Pyramid:',
        '        /\\         <- E2E (few, slow)',
        '       /  \\        <- System',
        '      /----\\       <- Integration',
        '     /------\\      <- Unit (many, fast)'
      ]
    },

    // Content Mode Change (configure)
    contentModeChange: {
      currentMode: 'Current mode:',
      warning: 'Changing Content Mode will regenerate all AI tool config files',
      explanations: {
        index: '  → AI will determine when to read standards based on task mapping',
        minimal: '  → AI must actively read standards, recommend using with Skills'
      }
    },

    // AGENTS.md Universal Output
    agentsMdPrompt: {
      title: 'AGENTS.md (Universal Standard)',
      description: 'AGENTS.md is an open standard (AAIF) supported by 60K+ open source projects.',
      description2: 'Generating it allows Copilot, Jules, Codex, and other tools to auto-read your project standards.',
      question: 'Generate AGENTS.md as a universal standards summary?'
    },

    // AI Tools Selection
    aiTools: {
      title: 'AI Development Tools',
      description: 'Select the AI coding assistants you use with this project',
      question: 'Which AI tools are you using?',
      separators: {
        dynamicSkills: '── Dynamic Skills ──',
        staticRules: '── Static Rule Files ──',
        agentsMd: '── AGENTS.md Tools ──',
        gemini: '── Gemini Tools ──'
      },
      choices: {
        claudeCode: '',
        none: 'None / Skip'
      }
    },

    // Skills Installation Location
    skillsLocation: {
      title: 'Skills Installation:',
      description: 'Choose where to install Skills',
      descriptionWithTools: 'Skills will work with:',
      question: 'Where should Skills be installed?',
      questionMulti: 'Select where to install Skills:',
      marketplaceWarning: 'Claude Code Skills installed via Marketplace',
      coexistNote: 'File installation will coexist with Marketplace version',
      separatorFileInstall: '── Or choose file installation location ──',
      validationNoMix: 'Cannot select "Skip" with other options',
      installCount: 'Will install Skills to {count} location(s)',
      gitSharingHint: 'Tip: Commit .claude/skills/ to Git to share with your team',
      choices: {
        marketplace: 'Skills then come from the plugin and none are written to this project',
        userLevel: 'User Level',
        projectLevel: 'Project Level',
        user: 'Shared across all projects',
        project: 'This project only',
        none: 'No Skills installation'
      },
      explanations: {
        marketplace: '  → Claude Code only, English skill texts only, stable releases only\n  → Puts no files in the project\n  → Run: /plugin install universal-dev-standards@asia-ostrich',
        user: '  → Skills available in all your projects',
        project: '  → Consider adding .claude/skills/ to .gitignore',
        none: '  → Full standards will be copied to .standards/'
      },
      warnings: {
        duplicateLevel: 'Same agent selected at both levels, keeping project level (shareable via Git)'
      }
    },

    // Marketplace Installation Guide
    marketplaceInstall: {
      claudeCodeTip: 'Pre-selected below: install the skills into this project (the main path). Claude Code also has a plugin, an alternative with limits (Claude Code only, English skill texts only, stable releases only, no files in the project). To use the plugin, deselect everything below, then run:',
      guide: 'Please run the following command in Claude Code:',
      note: 'After installation, Skills will auto-load and stay updated.',
      alreadyInstalled: 'Marketplace plugin already installed.',
      version: 'Version'
    },

    // Commands Installation
    commandsInstallation: {
      title: 'Slash Commands Installation',
      description: 'The following AI Agents support slash commands:',
      question: 'Select AI Agents to install slash commands',
      questionMulti: 'Select where to install slash commands:',
      installCount: 'Will install 15 slash commands for {count} AI Agent(s)',
      validationNoMix: 'Cannot select "Skip" with other options',
      gitSharingHint: 'Tip: Commit .claude/commands/ to Git to share with your team',
      choices: {
        skip: 'Skip (use Skills instead)',
        userLevel: 'User Level',
        projectLevel: 'Project Level'
      },
      explanations: {
        user: '  → Commands available in all your projects',
        project: '  → Commands only for this project'
      },
      warnings: {
        duplicateLevel: 'Same agent selected at both levels, keeping project level (shareable via Git)'
      }
    },

    // Output Language
    outputLanguage: {
      title: 'Output Language:',
      description: 'What language for AI output?',
      question: 'Select output language:',
      choices: {
        english: 'Standard international format',
        chinese: 'For Chinese-speaking teams',
        bilingual: 'Both English and Chinese'
      },
      labels: {
        english: 'English',
        chinese: 'Traditional Chinese',
        bilingual: 'Bilingual'
      }
    },

    // Install Mode
    installMode: {
      question: 'Select installation mode:',
      choices: {
        skills: 'Use Claude Code Skills',
        full: 'Install all standards without Skills'
      },
      explanations: {
        skills: [
          '  → Skills will be installed to ~/.claude/skills/',
          '  → Only static standards will be copied to .standards/'
        ],
        full: [
          '  → All standards will be copied to .standards/',
          '  → No Skills will be installed'
        ]
      }
    },

    // Adoption Level (configure)
    adoptionLevelConfig: {
      title: 'Adoption Level:',
      currentLevel: 'Current level:',
      question: 'Select new adoption level:',
      choices: {
        1: '6 core standards',
        2: '12 standards',
        3: 'All 16 standards'
      },
      warnings: {
        upgrade: '⚠ Upgrading level will add new standard files',
        downgrade: '⚠ Downgrading level will NOT remove existing files',
        downgradeHint: '  You may manually remove files from .standards/ if needed'
      }
    },

    // Methodology
    methodology: {
      title: 'Development Methodology:',
      experimental: '⚠️  [Experimental] This feature will be redesigned in v4.0',
      description: 'Select a methodology to guide your development workflow.',
      question: 'Which development methodology do you want to use?',
      labels: {
        tdd: 'TDD',
        bdd: 'BDD',
        sdd: 'SDD',
        atdd: 'ATDD',
        none: 'None'
      },
      choices: {
        tdd: 'Test-Driven Development (Red → Green → Refactor)',
        bdd: 'Behavior-Driven Development (Given-When-Then)',
        sdd: 'Spec-Driven Development (Spec First, Code Second)',
        atdd: 'Acceptance Test-Driven Development',
        none: 'No specific methodology'
      }
    },

    // AI Tools Management
    manageAITools: {
      title: 'AI Tools Management:',
      currentlyInstalled: 'Currently installed:',
      none: 'none',
      question: 'What would you like to do?',
      choices: {
        add: 'Add new AI tools',
        remove: 'Remove existing AI tools',
        view: 'View current AI tools',
        cancel: 'Cancel'
      },
      installedTitle: 'Installed AI Tools:',
      noTools: 'No AI tools installed',
      allInstalled: 'All AI tools are already installed!',
      noToolsToRemove: 'No AI tools to remove!',
      selectToAdd: 'Select AI tools to add:',
      selectToRemove: 'Select AI tools to remove:'
    },

    // Skills Update
    skillsUpdate: {
      upToDate: '✓ All Skills installations are up to date',
      title: 'Skills Update Available:',
      projectLevel: 'Project level (.claude/skills/):',
      userLevel: 'User level (~/.claude/skills/):',
      question: 'What would you like to do?',
      choices: {
        both: 'Update all Skills installations',
        project: 'Only update .claude/skills/',
        user: 'Only update ~/.claude/skills/',
        skip: 'Keep current versions'
      }
    },

    // Integration Configuration
    integration: {
      // promptIntegrationMode
      mode: {
        title: 'Integration Configuration:',
        description: 'Configure how AI assistant rule files are generated (CLAUDE.md, .cursorrules, etc.)',
        question: 'How would you like to configure integration files?',
        labels: {
          default: 'Default',
          custom: 'Custom',
          merge: 'Merge'
        },
        choices: {
          default: 'Use standard rule set',
          custom: 'Select specific rules to include',
          merge: 'Merge with existing rules file'
        }
      },
      // promptRuleCategories
      categories: {
        title: 'Rule Categories:',
        description: 'Select which standards to include in integration files',
        question: 'Select rule categories:',
        validation: 'Please select at least one category'
      },
      // Category labels for display
      categoryLabels: {
        'anti-hallucination': 'Anti-Hallucination',
        'commit-standards': 'Commit Standards',
        'code-review': 'Code Review',
        testing: 'Testing',
        documentation: 'Documentation',
        'git-workflow': 'Git Workflow',
        'error-handling': 'Error Handling',
        'project-structure': 'Project Structure'
      },
      // promptLanguageRules
      languageRules: {
        title: 'Language-Specific Rules:',
        description: 'Include language-specific coding standards',
        question: 'Include language-specific rules:'
      },
      // promptExclusions
      exclusions: {
        title: 'Custom Exclusions:',
        description: 'Specify patterns or rules to exclude from enforcement',
        question: 'Do you want to add custom exclusions?',
        inputPrompt: 'Enter exclusion patterns (comma-separated):'
      },
      // promptCustomRules
      customRules: {
        title: 'Project-Specific Rules:',
        description: 'Add custom rules specific to your project',
        question: 'Do you want to add project-specific custom rules?',
        inputPrompt: 'Enter custom rule (or empty to finish):'
      },
      // promptMergeStrategy (for integration files)
      mergeStrategy: {
        title: 'Existing Rules Detected:',
        description: 'Choose how to handle existing rules',
        question: 'How should we handle the existing rules?',
        choices: {
          append: 'Add new rules after existing ones',
          merge: 'Intelligently merge (avoid duplicates)',
          overwrite: 'Replace with new rules',
          keep: 'Keep existing, skip installation'
        }
      },
      // promptDetailLevel
      detailLevel: {
        title: 'Rule Detail Level:',
        description: 'Choose how detailed the generated rules should be',
        question: 'Select rule detail level:',
        choices: {
          minimal: 'Essential rules only (~50 lines)',
          standard: 'Balanced coverage (~150 lines)',
          comprehensive: 'Full documentation (~300+ lines)'
        },
        labels: {
          minimal: 'Minimal',
          standard: 'Standard',
          comprehensive: 'Comprehensive',
          complete: 'Complete'
        }
      },
      // promptRuleLanguage
      ruleLanguage: {
        question: 'Select rule documentation language:',
        choices: {
          en: 'English',
          zhTw: 'Traditional Chinese',
          bilingual: 'Bilingual'
        }
      },
      // Other messages
      noExistingFile: 'No existing rules file found. Using default mode.'
    },

    // Unified config menu (uds config with no arguments)
    config: {
      menuQuestion: 'What would you like to configure?',
      menuProjectSettings: 'Project settings (level, AI tools, Skills, format, workflow...)',
      menuPreferences: 'Preferences (UI language, HITL threshold, Vibe Coding)',
      menuShowConfig: 'Show current configuration (JSON)',
      // Preferences / Vibe Coding init
      initTitle: 'UDS Configuration Setup',
      initQuestion: 'What would you like to configure?',
      vibeMode: 'Vibe Coding Mode - For AI-assisted development',
      missionMode: 'Mission Mode - For goal-oriented development',
      customMode: 'Custom - Set individual options',
      customHint: 'Use: uds config set <key> <value>',
      vibeModeTitle: 'Vibe Coding Configuration',
      vibeModeDesc: 'Configure UDS for natural language-driven development',
      selectPreset: 'Select a preset:',
      presets: {
        relaxed: {
          name: 'Relaxed (Prototype/Hackathon)',
          description: 'Maximum speed, minimal interrupts. Good for rapid prototyping.'
        },
        balanced: {
          name: 'Balanced (Recommended)',
          description: 'Good balance between speed and safety. Confirms critical actions.'
        },
        strict: {
          name: 'Strict (Production)',
          description: 'Maximum safety. Confirms most actions. Good for production code.'
        }
      },
      applyingPreset: 'Applying preset:',
      confirmApply: 'Apply these settings?',
      cancelled: 'Configuration cancelled.',
      vibeEnabled: 'Vibe Coding mode enabled!',
      nextSteps: 'Next steps:',
      useSpec: 'Generate specs:',
      useSweep: 'Clean up code:',
      useQuickstart: 'Explore recipes:',
      // Display Language
      displayLanguageOption: 'Display Language - Change UI language',
      currentLanguage: 'Current language',
      noLanguageChange: 'Language unchanged.',
      languageUpdated: 'Display language updated!',
      regenerateForLanguage: 'Regenerate AI tool integrations with new language?'
    },

    // Command output messages
    commands: {
      personal: {
        needsGit: '--personal hides files through git, and this folder is not in a git repository. Nothing was installed.',
        conflict: '--personal writes CLAUDE.local.md only, so it cannot be combined with --claude-target project or --content-layout layered. Nothing was installed.',
        leftAlone: 'Left alone because the team has committed them: {files}. The tools that read only these files get no UDS instructions.',
        hidden: '✓ Personal install: git no longer lists the {count} files UDS just created. Added to {file}:',
        removed: 'Removed the UDS list from {file}.',
        trackedChanged: '⚠ This command changed files your team has committed. Check them with `git diff` before you commit:',
        failed: '✗ Could not update the list of personal files in git: {error}'
      },
      // XSPEC-500: the capability tier a skill is composed for (fast / standard / capable)
      capabilityTier: {
        tierDescriptions: {
          fast: 'fast: a model that follows instructions literally and needs the steps written out',
          standard: 'standard: a general-purpose model (the default)',
          capable: 'capable: a high-ceiling model that does better with the goal and the constraints than with a step list'
        },
        sources: {
          flag: '--capability-tier',
          'install-yaml': '.uds/install.yaml',
          calibration: 'calibration label',
          asked: 'your answer',
          default: 'default'
        },
        askTitle: 'Which capability layer matches the model you use with these skills? (not decided by a model name: only a calibration measures that)',
        modelDetected: 'ℹ {tool} is set to the model "{model}". That tells UDS which model you use; it does not decide the layer.',
        initNonInteractive: 'ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.',
        initChosen: 'Capability layer: {tier} ({source})',
        invalidTier: '✗ Unknown capability layer "{value}" (from {source}). Use one of: fast, standard, capable.',
        ignoredFlag: '! --capability-tier only takes effect with --plan or --apply; it is ignored here.',
        pending: '! Capability layer change pending: {from} → {to} ({source}). Run `uds update --plan` to see which skills it rewrites, then `uds update --apply`.',
        planHeader: 'Capability layer: {from} → {to}  (from {source})',
        planRewrites: '  Will rewrite {count} skill(s): {skills}',
        planRewritesNone: '  No skill text changes: no skill ships a different {to} layer. Only the choice is recorded in the manifest.',
        planLocalKept: '  Your own overlays in .uds/skill-overlays/ are kept and added last.',
        confirmRecord: 'Record the capability layer change ({from} → {to})?',
        labelStale: '! The calibration label {file} is {days} days old (model: {model}). Measure again after {max} days.',
        labelMismatch: '! The calibration label {file} was measured on "{labelModel}", but {tool} is set to "{model}". Measure again if you changed models.',
        labelInvalid: '! Calibration label {file} was not used: {reason}'
      },
      // Common messages used across commands
      common: {
        // git commit-msg hook (decision 659甲, board #225): what `uds init` / `uds update` / `uds check` say about it
        commitMsgHookInstalled: '✓ Installed the git commit-msg hook ({file}): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.',
        preCommitDisabled: 'pre-commit check: off (this project opted out). Turn it on again with `uds update --git-hooks`.',
        preCommitRemoved: '✓ Removed the UDS pre-commit check ({file}).',
        preCommitWouldRemove: 'Would remove the UDS pre-commit check ({file}).',
        preCommitWouldInstall: 'Would put the UDS pre-commit check back.',
        preCommitKeptDisabled: '⚠ git hooks are off, but {file} still runs the UDS check in lines UDS did not write, so they were left alone.',
        hooksPathUnset: '✓ Unset git core.hooksPath: it pointed at .husky, where no hook is left.',
        hooksPathWouldUnset: 'Would unset git core.hooksPath: it points at .husky, where no hook would be left.',
        commitMsgHookUpdated: '✓ Updated the git commit-msg hook ({file}) to this UDS version.',
        commitMsgHookCurrent: '✓ git commit-msg hook already in place ({file})',
        commitMsgHookWouldInstall: 'Would install the git commit-msg hook ({file}).',
        commitMsgHookWouldUpdate: 'Would update the git commit-msg hook ({file}).',
        commitMsgHookDisabled: 'git commit-msg hook: off (this project opted out). Turn it on again with `uds update --git-hooks`.',
        commitMsgHookRemoved: '✓ Removed the git commit-msg hook UDS had installed ({file}); git hooks are now off for this project.',
        commitMsgHookWouldRemove: 'Would remove the git commit-msg hook UDS installed ({file}).',
        commitMsgHookKeptDisabled: '⚠ git hooks are off, but {file} is not exactly what UDS wrote, so it was left alone.',
        commitMsgHookYieldedExisting: '⚠ git commit-msg check NOT installed: {file} already exists and is not UDS\'s, so it was left as is. To use the UDS check, add this line to it: universal-dev-standards check --commit-msg "$1"  (the UDS CLI must be installed in this project or on PATH).',
        commitMsgHookYieldedEdited: '⚠ git commit-msg check kept as is: {file} carries the UDS marker but was edited since UDS wrote it. To get the current one, delete the file and run `uds update`.',
        commitMsgHookYieldedHooksPath: '⚠ git commit-msg check NOT installed: git core.hooksPath is set to "{path}", which UDS does not manage. To use the UDS check, add this line to a commit-msg hook there: universal-dev-standards check --commit-msg "$1"  (the UDS CLI must be installed in this project or on PATH).',
        commitMsgHookNoGit: 'git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.',
        commitMsgHookUnknownDir: '⚠ git commit-msg check skipped: could not tell where git looks for hooks (is git installed?).',
        commitMsgHookError: '✗ Could not write the git commit-msg hook ({file}): {error}',
        commitMsgStatusActive: '✓ [commit-msg] git hook active ({file}): a malformed commit message is refused.',
        commitMsgStatusDisabled: '· [commit-msg] git hook is off: this project opted out (--no-git-hooks). Turn it on with `uds update --git-hooks`.',
        commitMsgStatusYielded: '⚠ [commit-msg] {file} is not UDS\'s and does not run the UDS check, so UDS does not check commit messages here. Add this line to it: universal-dev-standards check --commit-msg "$1"',
        commitMsgStatusNotInstalled: '⚠ [commit-msg] this clone has no git commit-msg hook (git hooks are per-clone), so commit messages are NOT checked. Turn it on with `uds update --git-hooks` (what it does: refuses a commit whose message is not <type>(<scope>): <subject>), or stop this reminder with `uds update --dismiss-hint commit-msg-hook`.',
        commitMsgStatusNotInstalledDismissed: '· [commit-msg] this clone has no git commit-msg hook, so commit messages are NOT checked (you asked not to be reminded).',
        commitMsgStatusNotInstalledHooksPath: '⚠ [commit-msg] git core.hooksPath is "{path}" and no commit-msg hook there runs the UDS check, so commit messages are NOT checked. Add this line to a commit-msg hook there: universal-dev-standards check --commit-msg "$1"',
        localePackMissingTitle: 'The {locale} skill texts are not in this copy of UDS, so the skills were installed in English.',
        localePackMissingLines: [
          'The Traditional and Simplified Chinese texts ship inside the UDS npm package (the locales/ folder), so this is not about your network: this copy of UDS is incomplete or damaged.',
          'To get the {locale} texts, reinstall UDS (npm install -g universal-dev-standards), then run: uds update --apply --skills --locale {localeLower}'
        ],
        notInitialized: '✗ Standards not initialized in this project.',
        runInit: 'Run `uds init` to initialize.',
        couldNotReadManifest: '✗ Could not read manifest file.',
        newerThanThisUds: '— newer than the v{cli} this uds ships; upgrade uds, not the project',
        upgradeUdsHint: 'Upgrade `uds` first (npm i -g universal-dev-standards, or @beta for a beta project); running `uds update` with this older `uds` would overwrite newer files.',
        downgradeRefused: 'Nothing was written: this project was installed by UDS {project}, and your `uds` is {cli} (older).',
        downgradeWhy: 'Writing with the older `uds` would put older standards, skills and records over the newer ones.',
        downgradeFix: 'Upgrade uds with: npm i -g universal-dev-standards@{project}   (or run it once with: npx universal-dev-standards@{project} {command})',
        downgradeOverride: 'To go back to the older version on purpose, add --allow-downgrade.',
        downgradePlanWarning: 'This project was installed by UDS {project}, and your `uds` is {cli} (older). The plan below is what the older `uds` would do; --apply (and every other writing form) refuses unless you upgrade `uds` or add --allow-downgrade.',
        downgradeRollbackNote: 'This project was installed by UDS {project}, and your `uds` is {cli} (older). --rollback restores the backup you chose, as you asked. Upgrade `uds` before the next update.',
        downgradeAllowed: '--allow-downgrade is on: this project was installed by UDS {project}; your older uds {cli} will write over it and record {cli}.',
        downgradeCheckBehind: 'Your uds ({cli}) is older than the version this project uses ({project}). Upgrade uds (npm i -g universal-dev-standards@{project}) before running `uds update`; an older `uds` would overwrite newer files.',
        version: 'Version',
        level: 'Level',
        format: 'Format',
        contentMode: 'Content Mode',
        aiTools: 'AI Tools',
        skills: 'Skills',
        methodology: 'Methodology',
        none: 'none',
        yes: 'Yes',
        no: 'No',
        cancelled: 'cancelled',
        total: 'Total',
        success: 'Success',
        error: 'Error',
        warning: 'Warning',
        tip: 'Tip'
      },

      // list command
      list: {
        title: 'Universal Development Standards',
        errorLevelRange: 'Error: Level must be 1, 2, or 3',
        showingLevel: 'Showing Level',
        errorUnknownCategory: 'Error: Unknown category',
        validCategories: 'Valid categories:',
        category: 'Category',
        appliesTo: 'Applies to',
        totalSummary: 'standards',
        withSkills: 'with Skills',
        referenceOnly: 'reference-only',
        runInitHint: 'Run `uds init` to adopt standards in your project.',
        seeGuide: 'See: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md'
      },

      // deps command (XSPEC-456 R6)
      deps: {
        notApplicableNoPackageJson: 'Not applicable: there is no package.json, so nothing was checked',
        notApplicableNoRuntimeDeps: 'Not applicable: this package declares no runtime dependencies, so nothing was checked'
      },

      // skills command
      // `uds quickstart` (issue #344). Step commands that start with `uds ` live in commands/quickstart.js and are not translated;
      // a step with a `comment` is guidance written the way a shell comment is, and is translated.
      quickstart: {
        title: 'UDS Quickstart Guide',
        intro: 'Select a workflow to see the recommended commands:',
        prompt: 'Which workflow do you want to follow?',
        notATerminal: 'Nothing here can answer the question (not a terminal), so every workflow is shown.',
        tipAll: 'Tip: Run "uds quickstart" in a terminal to pick one workflow.',
        tipOne: 'Tip: Run each command in order. Use "uds quickstart" anytime to see this guide again.',
        workflows: {
          microSpec: {
            name: 'Quick Spec → Implement (Micro-Spec)',
            description: 'Lightweight spec for simple features/fixes',
            steps: [
              { desc: 'Create micro-spec from intent' },
              { desc: 'Confirm spec for implementation' },
              { comment: 'Implement in your editor', desc: 'Write code following the spec' },
              { desc: 'Archive completed spec' }
            ]
          },
          fullSdd: {
            name: 'Full SDD Spec Flow (Boost)',
            description: 'Complete spec-driven development for complex features',
            steps: [
              { comment: 'Use the /sdd skill', desc: 'Full spec lifecycle with review (see `uds spec --help`)' },
              { desc: 'Create the spec, scoped' },
              { desc: 'Confirm after review' },
              { comment: 'Implement with /derive → /tdd', desc: 'Use forward derivation and TDD' }
            ]
          },
          tdd: {
            name: 'Test-Driven Development (TDD)',
            description: 'Red-Green-Refactor cycle',
            steps: [
              { comment: 'Drive TDD with the /tdd skill', desc: 'Red-Green-Refactor from your AI assistant' },
              { comment: 'Write failing test (RED)', desc: 'Define expected behavior' },
              { comment: 'Make it pass (GREEN)', desc: 'Minimal implementation' },
              { comment: 'Improve (REFACTOR)', desc: 'Clean up without breaking tests' }
            ]
          },
          health: {
            name: 'Check Project Health',
            description: 'Audit standards compliance and spec quality',
            steps: [
              { desc: 'Check standards file integrity' },
              { desc: 'Run i18n lint rules across canonical + locale variants' },
              { desc: 'Deep health diagnosis' }
            ]
          }
        }
      },

      // The pre-commit "code changed, no test changed" check (utils/test-change-check.js, XSPEC-444 R2), issue #344.
      commitOutput: {
        head: 'UDS check for this commit. Standards {version}, {files} file(s) as installed. Full report: run `uds check`',
        notices: 'About the project, not this commit (`uds check` says more):',
        andMore: '... and {count} more',
        moreFiles: '{files} and {count} more',
        warningsHead: '⚠ Warnings in this commit: {count}',
        item: '[{check}] {where}: {what} → {fix}',
        verdictWithWarnings: '⚠ Standards files are intact, with {count} warning(s) about this commit (listed above). The commit was not blocked.',
        codeWithoutTest: 'code changed, no test changed',
        fixCodeWithoutTest: 'add a test that fails without this change, or write the reason under "exempt" in {file}',
        unknownType: 'UDS cannot tell whether this is code',
        fixUnknownType: 'name the file type in {file} ("sourceExtensions" or "nonCodeExtensions")',
        fixPolicy: 'correct this setting',
        notChecked: 'not checked ({why})',
        fixGit: 'fix the git error, then run `uds check` with the change staged',
        fixHistory: 'fetch the full history, then run `uds check` again',
        fixScanner: 'run `node {rel}` to see the error',
        fixFinding: 'fix it, or write down why it is right',
        foundByScanner: 'found by the scanner',
        rules: {
          tautology: { what: 'this test can never fail', fix: 'compare what your code returns with the value you expect' },
          'no-assertion': { what: 'this test checks nothing', fix: 'assert on the result' },
          'all-skipped': { what: 'every test in this file is skipped', fix: 'turn the tests back on, or delete the file and say why in the commit message' },
          'empty-function': { what: 'this function is empty', fix: 'write it, or remove it' },
          'not-implemented': { what: 'this only says it is not implemented', fix: 'write it, or remove it' },
          'stub-marker': { what: 'a placeholder is left in the code', fix: 'finish it and delete the marker' }
        },
        fixLoosened: 'put the check back, or if the check was wrong, record it in {file} and have someone else approve it',
        fixLoosenedOnRecord: 'have someone other than the author approve it on the pull request',
        fixRequests: 'correct the file so it can be read',
        notLookedInto: 'UDS did not look for loosened checks here',
        fixNotLookedInto: 'compare it with the last version yourself',
        fixRead: 'make the folder readable',
        fixRecord: 'fill it in'
      },

      testChange: {
        couldNotRead: '⚠ [test-change] could not read the staged changes ({error}); the code-without-test check did not run.',
        blockedHead: '✗ [test-change] BLOCKED: this commit changes {count} code file(s) and touches no test file (XSPEC-444 R2, mode "block").',
        warnHead: '⚠ [test-change] This commit changes {count} code file(s) and touches no test file (XSPEC-444 R2). Warning only — the commit is not blocked.',
        listHeader: 'code files changed without a test change:',
        andMore: '... and {count} more',
        needsTest: 'A change to behavior needs a test that fails without it. Not a behavior change (generated code, a rename with edits)?',
        recordExemption: 'Record the exemption with its reason in {file}:  "exempt": [{ "pattern": "<glob>", "reason": "<why>" }]',
        makeBlock: 'To make this block the commit instead: set "mode": "block" in {file}.',
        unclassifiedHead: '⚠ [test-change] {count} changed file(s) are of a type UDS does not recognize, so it cannot tell whether they are code (never assumed fine, never blocks):',
        unclassifiedHow: 'Say what they are in {file}: "sourceExtensions": ["<ext>"] (code) or "nonCodeExtensions": ["<ext>"] (not code); test files: "testPatterns".',
        exemptHead: 'ℹ [test-change] exempt from the test requirement, with the reason on record:',
        pureRename: 'pure rename of {oldPath} (content unchanged)',
        policyExemption: 'policy exemption "{pattern}": {reason}',
        udsOwn: 'ℹ [test-change] not counted: {count} script(s) that UDS installed and nobody has changed since.'
      },

      layerInstall: {
        title: 'Layers of checks:',
        skipped: 'left out, as you chose',
        willUse: '`uds check` will run your own {tools} and warn about new problems; no file is changed',
        willAddEslint: 'adds ESLint with `{command}` and writes {file}; `uds check` will warn about new problems and never block',
        willAddRuff: 'writes {file} for the Ruff you have; `uds check` will warn about new problems and never block',
        keepsOther: 'you have {tools}; UDS leaves it as it is and adds nothing',
        pnp: 'Yarn Plug\'n\'Play keeps no node_modules, and `uds check` cannot find ESLint there; set `nodeLinker: node-modules`, or run ESLint yourself',
        noRuff: 'Ruff was not found; install it the way your project does (for example `uv add --dev ruff`, `poetry add --group dev ruff` or `pip install ruff`), then run `uds update --layers`',
        noLanguage: 'nothing to set up: no Node or Python project in this folder',
        notOffered: 'not offered in 7.3, so nothing is set up',
        howToSkip: 'To leave it out: `uds init --no-layer 2`. To turn it off later: `uds config set layers.2 off`.',
        question: 'Which layers of checks should UDS set up?',
        layerTwoName: '2 Static analysis',
        adding: 'Adding ESLint: {command}',
        added: 'ESLint added, {file} written',
        failed: '{tool} NOT set up: {why}',
        tryAgain: 'Nothing was left behind in your project files. To try again: uds update --layers',
        badLayer: '--no-layer takes a number from 1 to 5. Nothing was changed.',
        wasTurnedOff: 'Layer 2 is turned off in this project. Turn it on first: uds config set layers.2 on',
        packageStays: '{name} (a dev dependency UDS added; it stays, remove it yourself if nothing else uses it)'
      },

      skillListing: {
        tooLong: 'Claude Code may cut off the ends of your {skills} skill descriptions: they take {characters} characters, more than fits next to its own.',
        whatToDo: [
          'The model then has less to pick a skill by. You can still run each one by typing /name.',
          'To make room, delete the skill folders you do not need, or add "skillListingBudgetFraction": 0.02 to .claude/settings.json (it uses more of the context in every session).',
          'This is an estimate for a context window of 1M tokens; with 200K, only the names may be left, and it takes 0.05. `/doctor` in Claude Code shows the real numbers.'
        ],
        smallWindow: 'Only if your Claude Code model has a context window of 200K tokens: the descriptions of your {skills} skills do not fit, so they are cut short or left out. With 1M tokens they fit.',
        smallWindowWhatToDo: 'To list them in full, add "skillListingBudgetFraction": 0.05 to .claude/settings.json (it uses more of the context in every session), or delete the skill folders you do not need.'
      },

      ruleEnforcement: {
        question: 'Block a commit that adds a rule to CLAUDE.md, AGENTS.md or another AI rule file without saying how it is enforced?',
        badValue: 'ruleEnforcement must be on or off. Nothing was changed.',
        turnedOn: 'A commit that adds a rule to an AI rule file without saying how it is enforced is now blocked. Turn it off: uds config set ruleEnforcement off',
        turnedOff: 'New rules in AI rule files are no longer checked.',
        found: '{count} new rule(s) do not say how they are enforced. The commit is blocked.',
        clean: 'every new rule in the AI rule files says how it is enforced',
        stale: '{count} older rule(s) need another look. Warning only, nothing is blocked.',
        notChecked: 'NOT checked ({why})',
        noCommitYet: 'there is no earlier commit to compare with',
        fixFirstCommit: 'nothing to do: rules are checked from the second commit on',
        fixSettings: 'repair .uds/config.json, then run `uds check`',
        fixStale: 'look at the rule again: delete it, name the program that checks it, or set a new review date',
        fix: [
          'First ask whether the rule can go. If not, can a program stop it? Only then write it down. Add one of:',
          'Enforcement: program (path/to/check)',
          'Enforcement: not possible (why; review YYYY-MM-DD)',
          'Not a rule? Add <!-- not-a-rule --> to it.'
        ],
        why: {
          missing: 'does not say how it is enforced',
          noPath: 'names no program file',
          outside: '{path} is not a path inside the project',
          noFile: '{path} does not exist',
          noReason: 'does not say why a program cannot check it',
          noDate: 'has no review date (YYYY-MM-DD)',
          due: 'its review date {date} has passed',
          unreadable: 'the enforcement note is neither "program (...)" nor "not possible (...)"'
        }
      },

      commentRule: {
        badValue: 'commentRule must be on or off. Nothing was changed.',
        turnedOn: '`uds check` now warns about comments a change adds. It never blocks. Turn it off: uds config set commentRule off',
        turnedOff: '`uds check` no longer warns about added comments.',
        found: 'This change adds {count} comment(s). Warning only, nothing is blocked.',
        inFile: '{count} added comment(s)',
        clean: 'no added comment in JavaScript, TypeScript or Python files',
        notChecked: 'NOT checked ({why})',
        fix: 'name or split the code so that it says this itself; keep a comment only for a reason the code cannot show'
      },

      layerTwo: {
        notSet: 'not set',
        badValue: '{key} must be on or off. Nothing was changed.',
        turnedOff: 'Layer {layer} is off. UDS runs nothing for it, and an update does not bring it back. Turn it on: uds config set {key} on',
        turnedOn: 'Layer 2 is on: `uds check`, also before each commit, runs the ESLint and Ruff of this project and warns about new problems. It never blocks. Turn it off: uds config set layers.2 off',
        nothingToRun: 'Layer {layer} is no longer turned off, but UDS has no check of its own for it yet, so nothing runs.',
        notChecked: 'NOT checked: {tool} ({why})',
        eslintNotInstalled: 'ESLint is set up here and not installed',
        ruffNotInstalled: 'Ruff is set up here and not found in .venv, venv or on PATH',
        noTool: 'no ESLint or Ruff settings found in this project',
        fixNoTool: 'set up ESLint or Ruff, or turn the check off: uds config set layers.2 off',
        fixTool: 'make {tool} run by itself first, then run `uds check`',
        fixBaseline: 'restore the file from git, or delete it and run `uds check` to record again',
        noRecord: 'the problems that were already there are not on record, so new ones cannot be told apart',
        fixNoRecord: 'run `uds check` once and commit .uds/layer-2-baseline.json',
        recorded: '{tool}: {count} existing problem(s) recorded in {file}. Commit that file. From now on only new ones are listed.',
        shrunk: '{tool}: {count} old problem(s) are gone and were taken off the record ({file}).',
        clean: '{tool}: no new problem ({old} older one(s) on record)',
        nothingStaged: '{tool}: not measured (no staged file it looks at)',
        found: '{tool} found {count} new problem(s). Warning only, nothing is blocked.',
        older: '{count} older problem(s) are on record and not listed.',
        fixOther: 'fix the cause; do not switch the rule off to get past it',
        fixes: {
          'syntax-error': 'fix the syntax here; until the file parses, its other problems cannot be found',
          'no-undef': 'import or declare the name, or correct its spelling',
          'no-unused-vars': 'use it or remove it; if it should have been used, the missing use is the bug',
          'no-unreachable': 'remove the code after return or throw, or move it to where it should run',
          'no-dupe-keys': 'keep one of the keys; the last one wins without a word',
          'no-dupe-else-if': 'this branch never runs; correct its condition or remove it',
          'no-constant-condition': 'the condition never changes; put in the one that was meant, or remove the branch',
          'no-empty': 'handle the case, or say in a comment why nothing is to be done',
          'no-fallthrough': 'add break or return, or a "falls through" comment when it is meant',
          'no-self-assign': 'one side has the wrong name; correct it or remove the line',
          'no-cond-assign': 'use === to compare; assign before the condition when that is meant',
          'no-const-assign': 'use a new variable, or declare it with let',
          'no-redeclare': 'rename one of the two, or use the first',
          'use-isnan': 'use Number.isNaN(value); nothing equals NaN',
          'valid-typeof': 'correct the type name; typeof never returns this one',
          'no-unsafe-finally': 'move return or throw out of finally; there it hides the real error',
          F401: 'remove the import, or use it',
          F811: 'rename or remove one of the two; the second replaces the first',
          F821: 'import or define the name, or correct its spelling',
          F841: 'use the value, or do not store it',
          E711: 'use "is None" or "is not None"',
          E712: 'use the value itself as the condition',
          E722: 'name the exceptions you expect; a bare except also catches Ctrl-C',
          F541: 'remove the f, or put in the value that was meant',
          F632: 'use == to compare with a literal',
          E741: 'give it a name that cannot be read as 1 or 0'
        }
      },

      layers: {
        title: 'The seven layers of checks (read only; none of the project\'s tools was started)',
        names: ['Code shape', 'Static analysis', 'Tests', 'Formal proof', 'Runtime', 'Feedback loop', 'Rules and skills'],
        states: { running: 'yes', idle: 'installed, nothing runs it', missing: 'not found', 'cannot-tell': 'cannot tell', found: 'found', cancelled: 'turned off by you' },
        turnOn: 'Let `uds check` run these before each commit and list only new problems: uds config set layers.2 on',
        optional: 'not found (optional, not a gap)',
        runBy: 'run by {where}',
        reasons: {
          unread: 'UDS cannot read what this runs: {what} ({where})',
          'only-if-installed': '{what} runs only on a machine that has it ({where})',
          language: 'UDS knows the tools of Node and Python projects; this one has {what}',
          runtime: 'flags, replay and rollback do not show in the files'
        },
        notLookedAt: 'Not looked at: {what} (UDS knows the tools of Node and Python projects).',
        andMore: '... and {count} more'
      },

      loosenedChecks: {
        head: '[loosened-checks] this change makes {count} check(s) looser; {open} without an approval by someone other than the author.',
        headLocal: '[loosened-checks] this commit makes {count} check(s) looser. A reminder only: the commit is not blocked.',
        headSettings: '[loosened-checks] this change edits {count} linter, formatter or type-check setting(s) in a way UDS cannot call looser or stricter; {open} without an approval by someone other than the author.',
        headSettingsLocal: '[loosened-checks] this commit edits {count} linter, formatter or type-check setting(s) in a way UDS cannot call looser or stricter. A reminder only: the commit is not blocked.',
        none: '[loosened-checks] no check was made looser in {count} changed file(s), compared with {base}.',
        noBase: '⚠ [loosened-checks] NOT compared: the base commit {base} is not in this clone. Fetch the full history (GitHub Actions: actions/checkout with "fetch-depth: 0").',
        couldNotLook: '⚠ [loosened-checks] NOT compared: {error}',
        notGitHub: 'approvals can be read on GitHub pull requests only',
        badRequests: '⚠ [loosened-checks] {file} cannot be read ({error}); no request in it counts.',
        notLooked: '⚠ [loosened-checks] {count} changed test file(s) were NOT looked into (another language, test data, or a file UDS could not read):',
        andMore: '... and {count} more',
        before: 'before',
        after: 'after',
        nothing: '(nothing)',
        kinds: {
          'test-file-deleted': 'test file deleted',
          'test-deleted': 'test deleted',
          'test-skipped': 'test no longer runs as it did',
          'test-only': 'only this one runs, the rest are left out',
          'expectation-changed': 'expected value changed',
          'assertion-deleted': 'assertion deleted',
          'snapshot-changed': 'snapshot changed',
          'threshold-lowered': 'threshold lowered',
          'config-changed': 'test settings changed',
          'command-changed': 'the command that runs the checks changed',
          'rule-turned-down': 'lint rule turned down',
          'ignored-more': 'more files left out of the check',
          'type-check-off': 'type check switched off',
          'settings-changed': 'settings changed'
        },
        statusNoRequest: '→ not approved: no request on record',
        statusLocal: '→ request on record; the approval is read in the pull request',
        statusUnknown: '→ cannot confirm the approval: {error}',
        statusApproved: '→ approved by {by}',
        why_none: '→ not approved: request on record, no approving review yet',
        why_author: '→ not approved: the approving review is by an author of this change',
        why_stale: '→ not approved: the approving review is for an earlier commit; it needs a new one',
        why_standing: '→ not approved: the approving review is by someone who is not a member or collaborator',
        why_bot: '→ not approved: the approving review is by a bot',
        howToRequest: 'Was the check itself wrong? Add this to {file} and fill in "spec" with the requirement it rests on. Otherwise put the check back.',
        whoApproves: 'An approval counts only as a review on the pull request, by someone other than the author. "Approved" written in a file does not.',
        makeBlock: 'To fail the run instead of warning: set "loosenedChecks": { "mode": "block" } in {file}.'
      },

      skills: {
        title: 'Universal Dev Standards - Installed Skills',
        noSkillsInstalled: 'No Universal Dev Standards skills installed.',
        legacyMarketplaceWarning: '⚠ Legacy marketplace detected.',
        legacyMarketplaceHint: 'Consider upgrading to Plugin Marketplace for automatic updates.',
        totalUniqueSkills: 'Total unique skills',
        // Issue #344: the labels of each installation block.
        levelUser: 'User Level',
        levelProject: 'Project Level',
        pluginMarketplace: 'Plugin Marketplace',
        pluginMarketplaceLegacy: 'Plugin Marketplace (legacy)',
        agentAtLevel: '{agent} ({level} level)',
        levelNames: { project: 'project', user: 'user' },
        pathLabel: 'Path',
        skillsHeading: 'Skills ({count}):',
        unknownVersion: 'unknown',
        optionalNotInstalled: 'Optional, installed only when you ask: {names}. Add one with: uds update --add-skill <name>',
        skillFilesTracked: '`uds check` tracks {files} skill files for these skills (it counts files across every tool, not skills).',
        // XSPEC-462 R1: the two ways to install, side by side, each with its limits.
        installPaths: {
          title: 'Two ways to install UDS skills',
          projectTitle: 'Into the project (the main path)',
          projectCommands: [
            'uds init --skills-location project   (new project)',
            'uds update --apply --skills          (project already set up)'
          ],
          projectPoints: [
            'Works with many AI tools: Claude Code, OpenCode, Cursor, Codex, Copilot, Windsurf and more.',
            'Has Traditional and Simplified Chinese skill texts (a missing one falls back to English with a warning).',
            'Follows the UDS version you installed, beta releases included.',
            'You update it yourself: run the same command again after upgrading UDS.'
          ],
          pluginTitle: 'Claude Code plugin marketplace (an alternative, with limits)',
          pluginPoints: [
            'Claude Code only.',
            'English skill texts only: the plugin settings have no language choice.',
            'Follows stable releases only, so a beta of UDS gets no beta skills.',
            'Puts no files in the project, so `uds check` cannot compare them file by file.'
          ],
          bothNote: 'Installing both lists every skill twice in Claude Code (for example /commit and /universal-dev-standards:commit). Pick one; `uds check` warns when it finds both.'
        }
      },

      // check command
      check: {
        errorExitGate: {
          missing: '  ⚠ [error-exit] No single-exit check for error messages (scripts/check-error-exit.mjs).',
          why1: '    This gate stops every caller from turning an error response into its own human-readable string —',
          why2: '    the first one is the implementation; from the second on they drift apart, and the screen shows only "Bad Request".',
          howTo: '    To install it: `uds update` shows its content and asks before writing it.',
        },
        title: 'Universal Development Standards - Check',
        // Section headings that had no message key and printed in English in every language (dev-platform #302)
        agentsMdSyncCheck: 'AGENTS.md Standards Sync',
        skillsIntegrityCheck: 'Skills File Integrity',
        integrationBlocksCheck: 'Integration UDS Block Integrity',
        totalStandards: 'Total: {count} standards',
        // Basic status
        standardsInitialized: '✓ Standards initialized',
        adoptionStatus: 'Adoption Status:',
        installed: 'Installed',
        // Update info
        updateTarget: 'Update target (what `uds update` installs; this CLI ships it): {target}',
        updateAvailable: '⚠ Your installed standards are behind the update target: {current} → {latest}',
        runUpdate: 'Run `uds update` to bring standards, Skills and Commands to {target}',
        // File integrity
        fileIntegrity: 'File Integrity:',
        hashNotAvailable: 'ℹ Hash information not available (legacy manifest).',
        checkingExistence: 'Checking file existence only...',
        unchanged: 'unchanged',
        modified: 'modified',
        missing: 'missing',
        retired: 'no longer shipped by UDS',
        retiredHeader: '{count} tracked file(s) are gone because UDS stopped shipping them. That is the migration completed, not a fault:',
        retiredHint: 'Run `uds update` to drop their manifest records. `--restore` cannot bring them back — there is no source upstream.',
        existsNoHash: 'exists, no hash',
        summary: 'Summary: {unchanged} unchanged, {modified} modified, {missing} missing',
        // Actions available
        actionsAvailable: 'Actions available:',
        restoreOption: '• Run `uds check --restore` to restore all modified/missing files',
        diffOption: '• Run `uds check --diff` to view changes',
        interactiveOption: '• Run `uds check` for file-by-file decisions (interactive by default)',
        // Interactive mode
        interactiveMode: 'Interactive Mode:',
        filesNeedAttention: '{count} file(s) need attention.',
        modifiedLabel: 'Modified',
        missingLabel: 'Missing',
        actionPrompt: 'What would you like to do?',
        actionView: 'view    - View diff between current and original',
        actionRestore: 'restore - Restore to original version',
        actionKeep: 'keep    - Keep current version (update hash in manifest)',
        actionSkip: 'skip    - Skip this file for now',
        actionRestoreMissing: 'restore - Download and restore file',
        actionRemove: 'remove  - Remove from manifest (no longer track)',
        followUpPrompt: 'What would you like to do now?',
        keepingCurrent: '✓ Keeping current version. Hash updated.',
        removedFromManifest: '✓ Removed from manifest.',
        skipped: 'Skipped.',
        manifestUpdated: '✓ Manifest updated.',
        // Restore
        restoringFiles: 'Restoring files...',
        restoredCount: '✓ Restored {count} file(s)',
        restoreFailedCount: '✗ Failed to restore {count} file(s)',
        manifestUpdatedShort: 'Manifest updated.',
        // File restore messages
        restored: 'Restored',
        restoreLeftAlone: 'left as it is (--no-agents-md)',
        couldNotDetermineSource: 'Could not determine source',
        // Diff display
        couldNotReadFile: 'Could not read current file.',
        couldNotDetermineSource2: 'Could not determine original source path.',
        // XSPEC-453 R1: the original is the copy inside the installed package; nothing is downloaded.
        diffBaseline: 'Comparing against the original files in the installed UDS package (version {version}); no network is used. To see what UDS itself changed since, run `uds update --plan`.',
        diffBaselineVersionDiffers: 'Note: these standards were installed from UDS {installed}, but the package now installed is {version}. A file UDS changed between the two shows up below as a difference even if you did not touch it; `uds update --plan` lists those.',
        diffNone: 'No modified files, so there is nothing to diff.',
        noOriginalInPackage: 'This version of the package has no original for {file} (expected {source} in UDS {version}), so it cannot be compared. Nothing was downloaded; reinstall or upgrade universal-dev-standards.',
        couldNotReadOriginal: 'Could not read the packaged original of {file}.',
        diffOriginal: '--- Original',
        diffCurrent: '+++ Current',
        diffTruncated: '... (diff truncated, showing first 20 changes)',
        diffFor: 'Diff for: {file}',
        // Migration
        migratingToHash: 'Migrating to hash-based integrity checking...',
        migratedCount: '✓ Migrated {count} files to hash-based tracking',
        manifestUpgraded: 'Manifest version upgraded to 3.1.0',
        // Tip for migration
        tip: 'Tip:',
        migrateTip: 'Run `uds check --migrate` to enable hash-based integrity checking.',
        migrateTip2: 'This will compute hashes for all existing files.',
        // Skills status
        skillsStatus: 'Skills Status:',
        skillsViaMarketplace: '✓ Skills installed via Plugin Marketplace',
        skillsManaged: 'Managed by Claude Code plugin system',
        skillsNotFileBased: 'Note: Marketplace skills are not file-based',
        lastUpdated: 'Last updated',
        skillsInstalled: '✓ Skills installed',
        skillsGlobal: 'Global',
        skillsProject: 'Project',
        compatible: 'Compatible',
        openCodeNote: 'Note: OpenCode auto-detects .claude/skills/',
        skillsMarkedNotFound: '⚠ Skills marked as installed but not found',
        skillsNotInstalled: 'Skills not installed (using reference documents only)',
        // Coverage
        coverageSummary: 'Coverage Summary:',
        levelRequires: 'Level {level} requires {count} standards:',
        withSkills: '{count} with Skills (interactive AI assistance)',
        referenceDocs: '{count} reference documents',
        yourCoverage: 'Your coverage:',
        viaSkills: '{count} via Skills',
        viaDocs: '{count} via copied documents',
        // AI tool integration
        aiToolIntegration: 'AI Tool Integration Status:',
        fileNotFound: 'File not found',
        couldNotRead: 'Could not read file',
        standardsIndexPresent: 'Standards index present',
        standardsIndexCount: 'Index declares {count} standards (matches manifest)',
        standardsIndexCountMismatch: 'Index declares {declared} standards but the manifest has {actual}',
        agentsMdUnresolvedEntries: 'Manifest entries that match no installed standard ({count}), not counted above: {list}',
        agentsMdUnresolvedFix: 'They were removed upstream or misspelled. `uds update` does not prune them: delete them from the "standards" list in .standards/manifest.json.',
        agentsMdRetiredEntries: 'Retired standards still listed in the manifest ({count}), not counted above: {list}',
        agentsMdRetiredFix: 'UDS no longer ships them. `uds update --apply` removes them from the manifest and deletes their leftover files.',
        allSkillsIntact: 'All skill files intact',
        allCommandsIntact: 'All command files intact',
        allBlocksIntact: 'All UDS blocks intact',
        filesCount: '{count} files',
        linesCount: '{count} lines',
        skillsIntegritySummary: '{unchanged} unchanged, {modified} modified, {missing} missing',
        commandsIntegritySummary: '{unchanged} unchanged, {modified} modified, {missing} missing',
        blocksIntegritySummary: '{unchanged} intact, {modified} modified, {missing} missing',
        canUseFallback: 'Can use fallback',
        commandsInstalled: 'installed',
        commandsIntegrityCheck: 'Commands File Integrity',
        exceedsLineLimit: 'exceeds 150 line limit',
        missingInAgentsMd: 'Missing',
        noAiToolsConfigured: 'No AI tools configured',
        notInstalled: 'Not installed',
        path: 'Path',
        runUpdateIntegrations: 'Run "uds check --restore" or "uds update --integrations-only" to restore UDS content',
        runUpdateToRestore: 'Run "uds update" to restore',
        standardsOutOfSync: 'standards out of sync',
        standardsSynced: 'standards synced',
        standardsNothingToCompare: 'not measured: this project has no .ai.yaml standard to compare it with',
        standardsSyncedSkipped: 'standards synced, with manifest entries not counted',
        trackedCommandInstallations: 'Tracked command installations',
        trackedInstallations: 'Tracked installations',
        udsBlockModified: 'UDS block modified',
        udsMarkersRemoved: 'UDS markers removed',
        userContentPreserved: 'User customizations outside UDS blocks are preserved',
        manifestMayBeCorrupted: 'The .standards/manifest.json may be corrupted.',
        fullCoverageMissing: '[XSPEC-178] full-coverage-testing.ai.yaml not found.',
        fullCoverageMissingFix: 'Run `uds update` to install the full-coverage testing standard.',
        stubMarkersFound: '[STUB] {count} STUB marker(s) found in src/.',
        stubMarkersFix: 'Must be removed before UAT/production deployment (XSPEC-178).',
        gateNothingFound: 'nothing found',
        gateNothingFoundStaged: 'nothing found in the staged files',
        gateNotMeasured: 'not measured (this scan had no file to look at)',
        gateNotMeasuredStaged: 'not measured (none of the staged files is one this scan looks at)',
        gateBlocked: 'BLOCKED: {rel} found {count} finding(s) (mode "block").',
        gateWarned: '{rel} found {count} finding(s) — warning only, the commit is not blocked.',
        gateSeeAll: '... (run `node {rel}` to see everything)',
        gateCouldNotJudgeBlocked: 'BLOCKED: {rel} could not judge (mode "block" treats that as a failure): {why}',
        gateCouldNotJudge: '{rel} could not judge — this is NOT a pass: {why}',
        gateNotInstalled: '{list} not installed (the full-coverage-testing standard asks for them). `uds update` offers to install them.',
        gateLineNoTestFiles: 'no test files found — nothing was measured',
        gateLineUnparsed: '{count} test call(s) could not be parsed (unbalanced brackets) and were not judged',
        gateLineNotScanned: 'NOT scanned — {rest}',
        gateLineExempted: '{count} test(s) exempted by an ANTI_FAKE_EXEMPT comment with a reason (not judged):',
        gateLineNoEmptyRule: 'empty-function scan has no rule for: {list} (markers and "not implemented" bodies were still searched)',
        standardsReferenced: '{count}/{total} standards referenced',
        missingStandardsList: 'Missing: {list}',
        usingMinimalMode: 'Using minimal mode (no standards index)',
        coreRulesEmbedded: 'Core rules embedded',
        noAiToolFiles: 'No AI tool integration files configured.',
        toFixIntegration: 'To fix integration issues:',
        runUpdateToSync: '• Run `uds update` to sync all integration files',
        runConfigureTools: '• Run `uds config --type ai_tools` to manage AI tools',
        // Reference sync
        refSyncStatus: 'Reference Sync Status:',
        noRefsFound: 'No standard references found',
        refsNotInManifest: 'References not in manifest:',
        standardsNotReferenced: 'Standards with no "Reference:"/"參考:" line in this file (optional):',
        refsInSync: '{path}: references in sync ({count} refs)',
        noIntegrationRefs: 'No integration files with standard references found.',
        runSyncRefs: 'Run `uds update --sync-refs` to fix reference issues.',
        runIntegrationsOnly: 'Run `uds update --integrations-only` to regenerate integration files.',
        danglingRefs: 'references files that are not on disk:',
        brokenMentions: 'mentions paths that do not exist in this project:',
        brokenMentionsFix: 'These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.',
        danglingRefsFix: 'Run `uds update --integrations-only` to regenerate them.',
        commandsUntracked: '{count} installed command file(s) are covered by no hash — integrity is not checked for them',
        commandsUntrackedFix: 'Run `uds update --commands` to record them again.',
        // CLI update
        checkingCliUpdates: 'Checking for CLI updates...',
        couldNotCheckUpdates: 'ℹ Could not check for CLI updates (offline mode)',
        cliUpdateAvailable: 'CLI Update Available:',
        newCliAvailable: 'ℹ New CLI available: {latest} (this CLI is {current}). Separate from the standards above; upgrading it moves the update target.',
        currentCli: 'Current CLI',
        latestOnNpm: 'Latest on npm',
        latestStable: 'Latest stable',
        runNpmUpdate: 'Run: npm update -g universal-dev-standards  (or: yarn global upgrade / pnpm update -g)',
        // Final status
        projectCompliant: '✓ Standards files are intact. UDS does not check whether an AI has read or followed them',
        projectCompliantCommitMsgLeftAlone: '✓ Standards files are intact, but UDS does not check commit messages in this clone (see [commit-msg] above). It also does not check whether an AI has read or followed the standards',
        issuesDetected: '⚠ Some issues detected. Review above for details.',
        skillsIntegrityFix: '  Skill files listed above are missing or were changed: run `uds update --apply --skills` to reinstall them.',
        // XSPEC-462 R2: project skills and the UDS plugin are both installed. Information only.
        skillsTwiceTitle: '⚠ UDS skills are installed twice: {count} in this project (.claude/skills/) and the plugin {plugin}.',
        skillsTwiceNames: 'Claude Code runs plugin skills as /<plugin>:<skill> and project skills as /<skill>, so each skill shows up twice (for example /commit and /universal-dev-standards:commit).',
        skillsTwiceContext: 'Every skill\'s name and description is put into context on every turn, so the duplicate takes that space twice.',
        skillsTwiceChoose: 'Keep one:',
        skillsTwiceKeepProject: 'Keep the project copy: in Claude Code run /plugin uninstall {plugin}',
        skillsTwiceKeepPlugin: 'Keep the plugin: delete the UDS skill folders under .claude/skills/ (`uds uninstall --skills-only` removes the skills and commands of every tool in this project).',
        // XSPEC-465 R1: a personal skill has the same name as a UDS skill installed in the project. Information only.
        skillNameCollisionTitle: '⚠ {count} UDS skill(s) installed in this project share a name with a personal skill, and Claude Code runs the personal one without any error:',
        skillNameCollisionItem: '{command}: your {personal} replaces the UDS skill {uds}',
        skillNameCollisionEffect: 'Personal skills rank above project skills, so the UDS skill is never run under that name.',
        skillNameCollisionChoose: 'Pick one:',
        skillNameCollisionRename: 'Keep both: rename your personal skill (its folder name, and `name:` in its SKILL.md).',
        skillNameCollisionDrop: 'Keep yours only: delete the UDS skill folder under .claude/skills/ (`uds uninstall --skills-only` removes the skills and commands of every tool in this project).',
        skillNameCollisionLimits: 'This check does not see skills your organization deploys at enterprise level (they rank above personal skills), or personal skills added after this run. No warning is not proof of no collision; `uds check` looks again every time.',
        commandsIntegrityFix: '  Command files listed above are missing or were changed: run `uds update --apply --commands` to reinstall them.',
        commandsStaleRecordsIgnored: '  {count} command record(s) ignored: they describe commands UDS does not ship.',
        commandsElsewhereIgnored: '  {count} command record(s) ignored: those commands are installed at user level, shared by every project, so this project\'s check does not vouch for them.',
        skillsStaleRecordsIgnored: '  {count} skill record(s) ignored: they describe files UDS did not install (e.g. your own skills, or folders an old UDS copied in and later removed).',
        // Installation prompts
        offerSkillsInstallation: 'Skills Installation',
        offerCommandsInstallation: 'Commands Installation',
        selectSkillsToInstall: 'Select AI tools to install Skills for:',
        selectCommandsToInstall: 'Select AI tools to install Commands for:',
        skipInstallation: 'Skip',
        skillsInstalledSuccess: 'Installed Skills for {count} AI tools',
        commandsInstalledSuccess: 'Installed commands for {count} AI tools',
        // Read-only hint
        missingSkillsHint: 'Tip: Run `uds update` to install missing Skills/Commands',
        // Pre-commit hook wiring (XSPEC: uds init writes a hook but never
        // confirmed git would run it — this reports the gap, read-only)
        hookNotWiredTitle: '⚠ [pre-commit] {file} was installed, but git will not run it.',
        hookNotWiredOverride: '  git core.hooksPath is set to "{path}" — UDS will not override it. Confirm the hook there also runs `universal-dev-standards check` (the installed CLI — not the short name "uds", which on the npm registry is an unrelated package), or switch it yourself: git config --local core.hooksPath .husky',
        hookNotWiredUnwired: '  git core.hooksPath is not set, and {file} is not on git\'s default hook path.',
        hookNotWiredFix: '  Fix (per-clone — not committed, teammates must repeat it): git config --local core.hooksPath .husky',
        hookNotWiredFixNative: '  Fix: point core.hooksPath back to the default (git config --local --unset core.hooksPath), or add `uds check` under "{path}" instead.',
        // Order matters here: setting hooksPath BEFORE removing the `_/husky.sh`
        // line makes git execute {file} directly and fail on that line — verified
        // against a real adopter's exact legacy template, 2026-09-27. `uds init`
        // will not fix this for an already-initialized project (it refuses to run
        // at all once `.standards/` exists), so the fix must be self-contained here.
        hookNotWiredFixLegacy: '  Fix, in this exact order — this file still sources `_/husky.sh` (husky v8 syntax), a directory that only exists after husky\'s own bootstrap has run: (1) delete the line `. "$(dirname -- "$0")/_/husky.sh"` from {file}; (2) then run: git config --local core.hooksPath .husky (per-clone — not committed, teammates must repeat it). Doing (2) alone makes every commit fail with an error that `_/husky.sh` cannot be found ("No such file or directory" on macOS, ".: cannot open" on Linux).',
        hookNotWiredLegacyV8Fix: '  Also: {file} still sources `_/husky.sh` (husky v8 syntax) — delete that line too, or the fix above will make every commit fail with an error that `_/husky.sh` cannot be found ("No such file or directory" on macOS, ".: cannot open" on Linux).',
        // Missing shebang: independent of wiring — POSIX git falls back to
        // /bin/sh on ENOEXEC (a hook with no shebang), git for Windows does
        // not, and fails every commit with "cannot spawn {file}: No such
        // file or directory". Measured 2026-09-27 in CI (windows-latest).
        hookMissingShebangTitle: '⚠ [pre-commit] {file} has no shebang line — git cannot run it on Windows.',
        hookMissingShebangFix: '  Fix: add a `#!/bin/sh` shebang as the very first line of {file} (a husky-managed hook gets this automatically the next time `uds init` touches it), or re-run `uds init`.',
        hookBareUdsTitle: '⚠ [pre-commit] {file} asks npm to run the bare name "uds", which on the npm registry is an unrelated package (not this project).',
        hookBareUdsFix: '  Fix: run `uds update` — it replaces the line UDS itself wrote with one that only runs the installed UDS CLI. A line you wrote or edited yourself is left alone; change it to `universal-dev-standards check`.',
        // Summary mode (--summary)
        summary_mode: {
          title: 'UDS Status Summary',
          notInitialized: 'Not initialized',
          manifestError: 'Manifest error',
          version: 'Version',
          level: 'Level',
          files: 'Files',
          skills: 'Skills',
          commands: 'Commands'
        }
      },

      // audit command (commands/audit.js)
      audit: {
        title: 'UDS Audit Report',
        healthTitle: 'Health Check',
        patternsTitle: 'Patterns Detected',
        frictionsTitle: 'Friction Points',
        notInitialized: 'UDS not initialized in this project',
        suggestInit: 'Run `uds init` to install standards',
        allHealthy: 'All files intact',
        submitPrompt: 'Select findings to submit:',
        userCommentsPrompt: 'Additional comments (optional):',
        reportTitle: 'UDS Audit Feedback',
        dryRunNotice: 'Dry run — no issue created',
        offlineNoSubmit: 'Offline mode: the report is not submitted.',
        offlineDryRunHint: '  Use --dry-run to preview it, or run again without --offline to submit.',
        ghNotFound: 'gh CLI not found, using browser deeplink',
        copiedToClipboard: 'Full report copied to clipboard',
        urlTruncated: 'Report too long for URL, summary used. Full report on clipboard.',
        quietSummary: 'Health: {health} | Patterns: {patterns} | Frictions: {frictions}',
        noFindings: 'No issues found. Your UDS installation is healthy!',
        // Issue #344: the report flow (`uds audit --report`) and the body of the report it sends.
        confirmSend: 'Send this report as a public issue to {repo}?',
        reviewBeforeSend: 'This is the report that will be sent:',
        notSent: 'Not sent. Nothing was submitted.',
        titleLine: 'Title: {title}',
        labelsLine: 'Labels: {labels}',
        noFindingsSelected: 'No findings selected. Skipping submission.',
        issueCreated: 'Issue created: {url}',
        openingBrowser: 'Opening browser to create issue...',
        failedToSubmit: 'Failed to submit: {error}',
        createManually: 'Create issue manually: {url}',
        createIssueAt: 'Create issue: {url}',
        submitFeedbackHint: 'Submit feedback: uds audit --report',
        evidenceLine: 'Evidence: {value}',
        suggestedLine: 'Suggested: {value}',
        findingGroups: { health: 'Health', pattern: 'Pattern', friction: 'Friction' },
        frictionTypes: { modified: 'Modified', 'not-installed': 'Not-installed', unused: 'Unused', orphaned: 'Orphaned' },
        report: {
          udsVersion: 'UDS Version',
          nodeVersion: 'Node Version',
          os: 'OS',
          healthIssues: 'Health Issues',
          patternSuggestions: 'Pattern Suggestions',
          evidence: 'Evidence',
          frictionReports: 'Friction Reports',
          userComments: 'User Comments',
          detailSeparator: ': ',
          titleHealth: '{count} health',
          titlePatterns: '{count} patterns',
          titleFrictions: '{count} frictions',
          titleSeparator: ', ',
          titleNone: 'No issues'
        }
      },

      // init command (commands/init.js)
      init: {
        title: 'Universal Development Standards - Initialize',
        alreadyInitialized: '⚠ Standards already initialized in this project.',
        useUpdateOrDelete: 'Use `uds update` to update, or delete .standards/ to reinitialize.',
        useUpdateWithHooks: 'To add enforcement hooks to this project (including for tools UDS began supporting after you initialized), run `uds update --with-hooks`.',
        // Detection
        detectingProject: 'Detecting project characteristics...',
        analysisComplete: 'Project analysis complete',
        userFlowInstalled: 'Screen or user flow detected ({signals}): installing release-readiness-gate',
        userFlowNotInstalled: 'No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)',
        agentsMdLeftAlone: 'AGENTS.md is left as it is (--no-agents-md): UDS writes no instructions there, so a tool that reads only that file gets none.',
        languages: 'Languages',
        frameworks: 'Frameworks',
        aiTools: 'AI Tools',
        // Skills status
        skillsStatus: 'Skills Status:',
        projectLevel: 'Project level',
        userLevel: 'User level',
        notInstalled: 'not installed',
        noSkillsDetected: 'No Skills installation detected',
        // The skills folder holds UDS skills but no manifest says which version: said as a word, not as "vunknown".
        skillsVersionUnknown: 'unknown',
        skillsMarketplaceInstalled: 'Marketplace',
        // No AI tools selected - exit
        noAiToolsSelected: 'No AI tools selected.',
        noAiToolsExplanation: '  UDS provides development standards for AI coding assistants.',
        noAiToolsExplanation2: '  Without an AI tool, there is nothing to install.',
        // Integration
        integrationConfig: 'Integration Configuration:',
        sharedRuleConfig: 'All selected tools will share the same rule configuration.',
        // Config summary
        configSummary: 'Configuration Summary:',
        standardsScope: 'Standards Scope',
        standardsScopeLean: 'Lean (Skills handle the rest)',
        standardsScopeComplete: 'Complete',
        contentModeLabel: 'Content Mode',
        contentModeIndex: 'Standard (recommended)',
        contentModeMinimal: 'Minimal (core only)',
        displayLanguageLabel: 'Display Language',
        integrations: 'Generated Configs',
        skillsLabel: 'Skills',
        skillsMarketplace: 'Plugin Marketplace (managed by Claude Code)',
        skillsFromPluginTitle: 'Skills: provided by the Claude Code plugin (no skill file was written to this project).',
        installErrorsAffectedAll: '-> {count} files affected: {names}',
        installErrorsAffectedFirst: '-> {count} files affected, the first {shown}: {names}',
        skillsSkippedTitle: 'Skills: none will be installed into this project.',
        skillsFromPluginLines: [
          'Install the plugin in Claude Code: /plugin marketplace add AsiaOstrich/universal-dev-standards, then /plugin install universal-dev-standards@asia-ostrich',
          'The plugin works in Claude Code only, loads English skill texts only, follows stable releases only, and puts no files in the project.',
          'To put the skills into this project instead (many AI tools, Chinese texts): uds config --type skills --ai-tool claude-code --skills-location project --yes'
        ],
        skillsInstallTo: 'install/update to {location}',
        skillsUsingExisting: 'using existing ({location})',
        skillsInstalledToCount: '{count} locations',
        commandsLabel: 'Slash Commands',
        commandsInstalledToCount: '{count} locations',
        integrationConfigLabel: 'Integration Config',
        ruleCategoriesLabel: 'Rule Categories',
        gitWorkflow: 'Git Workflow',
        releaseMode: 'Release Mode',
        mergeStrategy: 'Merge Strategy',
        outputLanguage: 'Output Language',
        testLevels: 'Test Levels',
        // Prompts
        proceedInstall: 'Proceed with installation?',
        installCancelled: 'Installation cancelled.',
        // Spinners
        copyingStandards: 'Copying standards...',
        copiedStandards: 'Copied {count} standard files',
        copyingExtensions: 'Copying extensions...',
        copiedExtensions: 'Copied {count} extension files',
        generatingIntegrations: 'Generating integration files...',
        generatedIntegrations: 'Generated {count} integration files',
        generatingClaudeMd: 'Generating CLAUDE.md...',
        generatedClaudeMd: 'Generated CLAUDE.md',
        couldNotGenerateClaudeMd: 'Could not generate CLAUDE.md',
        generatingAgentsMd: 'Generating AGENTS.md (universal summary)...',
        generatedAgentsMd: 'Generated AGENTS.md (universal summary)',
        couldNotGenerateAgentsMd: 'Could not generate AGENTS.md',
        installingSkills: 'Installing Skills...',
        // Named per detected tool, never per one tool: the install now goes to each
        // tool's own path (XSPEC-408 §18.3), so a Claude-only label would be a lie.
        skillsPathUnknown: 'no verified skills path for this tool — nothing was installed for it',
        skillsNoUserPath: 'has no user-level skills folder (only the project one) — nothing was installed for it at the user level; run again with --skills-location project to install it into this project',
        installedSkills: 'Installed {count} Skills to {locations}',
        installedSkillsWithErrors: 'Installed {count} Skills with {errors} errors',
        // P1-CLI-1: locale fallback summary (printed after install when some
        // skills lack a localized variant and fell back to English source)
        localeFallbackTitle: 'Locale fallback: {count} skill(s) fell back to English because no {locale} variant exists:',
        localeFallbackHint: 'See locales/COVERAGE.md for full coverage status.',
        // Success
        initializedSuccess: '✓ Standards initialized successfully!',
        filesCopied: '{count} files copied to project',
        skillsUsingMarketplace: 'Skills: Using Plugin Marketplace installation',
        skillsInstalledTo: '{count} Skills installed to {locations}',
        manifestCreated: 'Manifest created at .standards/manifest.json',
        errorsOccurred: '⚠ {count} error(s) occurred:',
        // Next steps
        nextSteps: 'Next steps:',
        reviewDirectory: '1. Review .standards/ directory',
        addToVcs: '2. Add .standards/ to version control',
        restartAgent: '3. Restart {tools} to load new Skills',
        runCheck: 'Run `uds check` to verify adoption status'
      },

      // update command
      update: {
        skillsNoUserPath: 'has no user-level skills folder (only the project one), so this update left it out. To put its skills into this project instead: uds config --type skills --ai-tool antigravity --skills-location project',
        errorExitOffer: {
          title: '  Single exit for error messages (gate)',
          guards: '    It guards against: every caller turning an error response into its own human-readable string.',
          drift: '    The first one is the implementation; from the second on they drift apart, and the screen shows only "Bad Request".',
          willWrite: '    Will write: scripts/check-error-exit.mjs (plain Node, no dependencies, {kb}KB)',
          exit2a: '    Once written it exits 2 until you fill in its CONFIG — on purpose:',
          exit2b: '    a gate that quietly passes in a new repo cannot be told apart from one that is not installed.',
          question: 'Write this gate to scripts/check-error-exit.mjs?',
          skipped: '  Skipped. `uds check` will remind you again, but will not write it by itself.',
          written: '  ✓ Wrote scripts/check-error-exit.mjs',
          next: '    Next: fill in the CONFIG at the top of the file, then wire it into your CI or pre-commit.',
        },
        title: 'Universal Development Standards - Update',
        // CLI update
        cliUpdateAvailable: '⚡ New CLI version available!',
        bundledVersion: 'Your bundled version',
        latestOnNpm: 'Latest on npm',
        whatToDo: 'What would you like to do?',
        updateCliFirst: 'Update CLI first (recommended)',
        continueWithCurrent: 'Continue with current CLI',
        cancel: 'Cancel',
        operationCancelled: 'Operation cancelled.',
        updatingCli: 'Updating CLI...',
        cliUpdated: 'CLI updated successfully!',
        rerunUpdate: '✓ Please run `uds update` again to update standards.',
        cliUpdateFailed: 'Failed to update CLI',
        permissionIssue: 'This may be due to permission issues.',
        tryManually: 'Try manually with sudo:',
        // Version info
        currentVersion: 'Current version',
        latestVersion: 'Latest version',
        upToDate: '✓ Standards are up to date.',
        // Pre-commit hook migration (bare-name `uds` on the npm registry is not this project)
        hookMigrated: '✓ .husky/pre-commit: replaced the line an older UDS wrote (it asked npm to resolve the bare name "uds", which is not this project) with one that runs only the installed UDS CLI.',
        hookWouldMigrate: '+ .husky/pre-commit: would replace the line an older UDS wrote (it asks npm to resolve the bare name "uds", which is not this project) with one that runs only the installed UDS CLI.',
        hookLegacyKept: '⚠ .husky/pre-commit line {line} ("{text}") asks npm to resolve the bare name "uds", which on the npm registry is an unrelated package. UDS did not write this exact line, so it was left alone. Change it to "universal-dev-standards check" — it needs the UDS CLI installed in this project or on PATH.',
        hookMigrateFailed: '⚠ Could not rewrite .husky/pre-commit: {error}. The line that asks npm for the bare name "uds" is still there — change it to "universal-dev-standards check".',
        hookNativeMigrated: '✓ .git/hooks/pre-commit: replaced the hook an older UDS wrote ({from}) with the current one. The old one ran the check with its errors thrown away and let every commit through; the new one stops a commit when `check --ci` reports an issue.',
        hookNativeWouldMigrate: '+ .git/hooks/pre-commit: would replace the hook an older UDS wrote ({from}) with the current one. The old one ran the check with its errors thrown away and let every commit through; the new one stops a commit when `check --ci` reports an issue.',
        hookNativeKept: '⚠ .git/hooks/pre-commit line {line} ("{text}") runs the UDS check and lets the commit through whatever it finds. The file is not exactly what UDS wrote, so it was left alone. Change that line to "universal-dev-standards check --ci" — it needs the UDS CLI installed in this project or on PATH.',
        hookHuskyCiMigrated: '✓ .husky/pre-commit: the UDS block now runs `check --ci`, so the hook stops a commit when the check finds an issue. (The block an earlier beta wrote ran `check` alone, which exits 0 even when a standard file was edited.)',
        hookHuskyCiWouldMigrate: '+ .husky/pre-commit: would change the UDS block to run `check --ci`, so the hook stops a commit when the check finds an issue. (The block an earlier beta wrote ran `check` alone, which exits 0 even when a standard file was edited.)',
        hookNativePassedMigrated: '✓ .git/hooks/pre-commit: it no longer prints "Pre-commit checks passed" below the warnings about a commit.',
        hookNativePassedWouldMigrate: '+ .git/hooks/pre-commit: would no longer print "Pre-commit checks passed" below the warnings about a commit.',
        hookNativeFromLegacy: 'UDS 5.x to 6.13.1: `uds check 2>/dev/null || true`',
        hookNativeFromWithoutCi: 'UDS 6.14.0 betas: `check` without `--ci`',
        hookNativeFailed: '⚠ Could not rewrite .git/hooks/pre-commit: {error}. It still lets every commit through — replace its UDS check line with "universal-dev-standards check --ci".',
        newerVersion: '(You have a newer version than the registry: {version})',
        updateAvailable: 'Update available: {current} → {latest}',
        // Files
        filesToUpdate: 'Files to update:',
        // Confirmation
        confirmUpdate: 'Proceed with update? This will overwrite existing files.',
        updateCancelled: 'Update cancelled.',
        // Spinners
        updatingStandards: 'Updating standards...',
        updatedStandards: 'Updated {count} standard files',
        syncingIntegrations: 'Syncing integration files...',
        syncedIntegrations: 'Synced {count} integration files',
        prunedOrphanedBlockHashes: 'Pruned {count} orphaned integration hash(es): {files}',
        droppedRetiredHashes: 'Dropped {count} manifest record(s) for files UDS no longer ships and that are already gone:',
        droppedForeignSkillHashes: 'Dropped {count} skill record(s) that do not describe files UDS installed.',
        droppedForeignCommandHashes: 'Dropped {count} command record(s) for commands UDS does not ship.',
        droppedForeignNames: 'Dropped {count} skill/command name(s) from the manifest that UDS does not ship or that are not installed.',
        // Success
        updateSuccess: '✓ Standards updated successfully!',
        versionUpdated: 'Version: {current} → {latest}',
        integrationsSynced: 'Integration files synced: {count}',
        errorsOccurred: '⚠ {count} file(s) could not be updated:',
        // Skills update
        skillsUpdateAvailable: 'Skills update available:',
        skillsCurrent: 'Current',
        skillsLatest: 'Latest',
        updateViaMarketplace: 'Update via Plugin Marketplace:',
        autoUpdate: 'Auto-update: Restart Claude Code (updates on startup)',
        manualUpdate: 'Manual: Run /plugin marketplace update asia-ostrich',
        skillsUpdateCommand: 'Update them with: uds update --apply --skills',
        // Integrations only
        updatingIntegrationsOnly: 'Updating integration files only...',
        noAiToolsConfigured: '⚠ No AI tools configured in manifest.',
        runConfigure: 'Run `uds config` to add AI tools.',
        regeneratingIntegrations: 'Regenerating integration files...',
        regeneratedIntegrations: 'Regenerated {count} integration files',
        integrationsSuccess: '✓ Integration files updated successfully!',
        filesUpdatedList: 'Files updated: {files}',
        integrationsErrors: '⚠ {count} error(s):',
        // Sync refs
        syncingRefs: 'Syncing integration references...',
        noIntegrationConfigs: '⚠ No integration configurations found in manifest.',
        integrationConfigsBackfilled: 'Rebuilt integration config for {count} file(s) from the manifest.',
        integrationConfigsRequired: 'Integration configs are required for reference sync.',
        thisHappensWhen: 'This happens when:',
        oldVersion: '- The project was initialized with an older version of UDS',
        manuallyCopied: '- Integration files were manually copied, not generated',
        toFixThis: 'To fix this, you can either:',
        reinitialize: '1. Re-initialize the project: uds init (delete .standards/ first)',
        manuallyUpdateFiles: '2. Manually update the integration files',
        expectedCategories: 'Expected categories from manifest.standards:',
        skipping: 'Skipping {path}: file not found',
        alreadyInSync: '{path}: already in sync',
        unknownTool: '⚠ {path}: unknown tool, skipping',
        updated: '✓ Updated {path}',
        categoriesChanged: 'Categories: {old} → {new}',
        failedToUpdate: '✗ Failed to update {path}: {error}',
        updatedCount: '✓ Updated {count} integration file(s)',
        skippedCount: 'Skipped {count} file(s) (already in sync or not found)',
        // New features discovery
        newFeaturesAvailable: 'New Features Available',
        newFeaturesAvailableHint: 'Note: New features available for your AI tools',
        skillsNotInstalledFor: 'Skills not yet installed for these AI tools:',
        commandsNotInstalledFor: 'Slash commands not yet installed for these AI tools:',
        installSkillsNow: 'Would you like to install Skills for these AI tools?',
        installCommandsNow: 'Would you like to install slash commands for these AI tools?',
        selectSkillsToInstall: 'Select AI tools to install Skills for:',
        selectCommandsToInstall: 'Select AI tools to install Commands for:',
        skipSkillsInstallation: 'Skip Skills installation',
        skipCommandsInstallation: 'Skip Commands installation',
        skipValidationError: 'Cannot select Skip with other options',
        skillsLevelQuestion: 'Where should Skills be installed?',
        projectLevel: 'Project level',
        userLevel: 'User level',
        installingNewSkills: 'Installing Skills...',
        installingNewCommands: 'Installing commands...',
        newSkillsInstalled: 'Installed Skills for {count} AI tools',
        newSkillsInstalledWithErrors: 'Installed Skills with {errors} errors',
        newCommandsInstalled: 'Installed commands for {count} AI tools',
        newCommandsInstalledWithErrors: 'Installed commands with {errors} errors',
        // Outdated Skills/Commands
        skillsOutdatedFor: 'Skills updates available for these AI tools:',
        commandsOutdatedFor: 'Commands updates available for these AI tools:',
        selectSkillsToUpdate: 'Select AI tools to update Skills for:',
        selectCommandsToUpdate: 'Select AI tools to update Commands for:',
        skipSkillsUpdate: 'Skip Skills update',
        skipCommandsUpdate: 'Skip Commands update',
        updatingSkills: 'Updating Skills...',
        skillsUpdated: 'Updated Skills for {count} AI tools',
        skillsUpdatedWithErrors: 'Updated Skills with {errors} errors',
        updatingCommands: 'Updating Commands...',
        commandsUpdated: 'Updated Commands for {count} AI tools',
        // XSPEC-454 R4: the number of tools and the number of commands are different numbers and need different slots.
        // `commandsUpdated` above counts TOOLS; feeding it the command count printed "51 AI tools" for one tool.
        commandsUpdatedCounts: 'Updated {commands} commands for {tools} AI tool(s): {locations}',
        commandsUpdatedWithErrors: 'Updated Commands with {errors} errors',
        // New standards detection
        newStandardsFound: '{count} new standard(s) available (upstream has them, this project does not):',
        installNewStandards: 'Install these new standards?',
        installingNewStandards: 'Installing new standards...',
        newStandardsInstalled: 'Installed {count} new standard(s)',
        // Marketplace detection
        alreadyViaMarketplace: 'already via Marketplace',
        marketplaceCoexistNote: 'Note: File-based installation will coexist with Marketplace version',
        // Duplicate cleanup
        cleaningDuplicates: 'Checking for duplicate installations...',
        duplicatesFound: 'Found duplicate installations:',
        duplicatesCleaned: 'Cleaned {count} duplicate installation(s)',
        legacyCleaned: 'Cleaned {count} legacy command file(s)',
        noDuplicatesFound: 'No duplicate installations found',
        // Post-update integrity check
        missingAfterUpdate: '⚠ {count} file(s) still missing after update',
        restoreMissingPrompt: 'Restore {count} missing file(s)?',
        restoringMissing: 'Restoring missing files...',
        restoredCount: 'Restored {restored}/{total} file(s)'
      },

      // configure command
      configure: {
        title: 'Universal Development Standards - Configure',
        currentConfig: 'Current Configuration:',
        selectOption: 'What would you like to configure?',
        // Menu options
        optionFormat: 'Format (AI/Human)',
        optionWorkflow: 'Git Workflow Strategy',
        optionMergeStrategy: 'Merge Strategy',
        optionOutputLanguage: 'Output Language',
        optionTestLevels: 'Test Levels',
        optionAITools: 'AI Tools - Add/Remove AI integrations',
        optionLevel: 'Adoption Level - Change Level 1/2/3',
        optionContentMode: 'Content Mode - Change full/index/minimal',
        optionMethodology: 'Methodology - Change development methodology',
        optionReleaseMode: 'Release Mode - CI/CD, Manual, or Hybrid',
        optionAll: 'All Options',
        experimental: '[Experimental]',
        // Labels
        gitWorkflow: 'Git Workflow',
        releaseMode: 'Release Mode',
        mergeStrategy: 'Merge Strategy',
        outputLanguage: 'Output Language',
        testLevels: 'Test Levels',
        // Spinners
        removingIntegrations: 'Removing integration files...',
        integrationsRemoved: 'Integration files removed',
        updatingConfig: 'Updating configuration...',
        configUpdated: 'Configuration updated',
        addingStandards: 'Adding new standards for higher level...',
        standardsAdded: 'New standards added',
        regeneratingIntegrations: 'Regenerating integration files...',
        regeneratedIntegrations: 'Regenerated {count} integration files',
        // Messages
        removed: 'Removed',
        couldNotRemove: 'Could not remove',
        noChanges: 'No changes made.',
        newConfig: 'New Configuration:',
        applyChanges: 'Apply these changes?',
        configCancelled: 'Configuration cancelled.',
        configSuccess: '✓ Configuration updated successfully!',
        newOptionsCopied: '{count} new option/standard files copied',
        integrationsRegenerated: '{count} integration files regenerated',
        errorsOccurred: '⚠ {count} error(s) occurred:',
        // Skills and Commands configuration
        optionSkills: 'Skills - Manage Skills installations',
        optionCommands: 'Commands - Manage slash commands',
        noAiToolsConfigured: 'No AI tools configured',
        addAiToolsFirst: 'Add AI tools first with: uds config --type ai_tools',
        currentSkillsStatus: 'Current Skills status:',
        currentCommandsStatus: 'Current Commands status:',
        notInstalled: 'Not installed',
        skillsAction: 'What would you like to do with Skills?',
        commandsAction: 'What would you like to do with Commands?',
        installSkills: 'Install/Update Skills',
        installCommands: 'Install/Update Commands',
        viewStatus: 'View status only',
        installingSkills: 'Installing Skills...',
        installingCommands: 'Installing Commands...',
        skillsInstallSuccess: 'Skills installed successfully',
        skillsInstallPartial: 'Skills installed with some issues',
        commandsInstallSuccess: 'Commands installed successfully',
        commandsInstallPartial: 'Commands installed with some issues',
        totalInstalled: 'Total installed',
        errors: 'Errors',
        noCommandSupportedTools: 'No AI tools with command support configured',
        commandSupportedList: 'Tools that support commands: OpenCode, Copilot, Roo Code, Gemini CLI',
        commandsInstalled: 'commands',
        // Smart apply
        applyChangesNow: 'Apply changes now? (regenerate integration files)',
        runUpdateLater: 'Run `uds update --integrations-only` later to apply changes',
        applyingChanges: 'Applying changes...',
        changesApplied: 'Changes applied successfully',
        // Declined features
        previouslyDeclined: 'Previously declined',
        reinstallDeclinedSkills: 'Reinstall declined Skills',
        reinstallDeclinedCommands: 'Reinstall declined Commands',
        skillsLevelQuestion: 'Where should Skills be installed?',
        projectLevel: 'Project level',
        userLevel: 'User level',
        // Marketplace detection
        viaMarketplace: 'Via Marketplace',
        marketplaceOnly: 'Marketplace only (no local files)',
        marketplaceCoexistNote: 'Note: File-based installation will coexist with Marketplace version'
      },

      // uninstall command
      uninstall: {
        title: 'UDS Uninstall',
        selectCategories: 'Select categories to remove:',
        categoryHooks: 'Git Hooks',
        categorySkills: 'Skills & Commands',
        categoryIntegrations: 'Integration Files',
        categoryStandards: 'Standards',
        category_hooks: 'Hooks',
        category_skills: 'Skills',
        category_integrations: 'Integrations',
        category_standards: 'Standards',
        nothingSelected: 'Nothing selected. Aborting.',
        dryRunMode: '(dry-run mode — no files will be modified)',
        dryRunHint: 'Dry-run complete. Run without --dry-run to apply.',
        previewTitle: 'The following changes will be made:',
        willRemove: 'Remove',
        willSkip: 'Skip',
        confirmUninstall: 'Proceed with uninstall?',
        integrationAction: 'What should be done?',
        removeBlockOnly: 'Remove UDS block only (keep user content)',
        deleteEntireFile: 'Delete entire file',
        skipFile: 'Skip this file',
        uninstallSuccess: '✓ Uninstall complete.',
        uninstallPartial: '⚠ Uninstall completed with errors.',
        removed: 'Removed',
        skippedLabel: 'Skipped',
        errorsLabel: 'Errors',
        cannotPrompt: 'Cannot ask for confirmation: nothing is attached to answer the prompt (non-interactive shell, CI, or a pipe).',
        cannotPromptHint: 'Nothing has been changed. Re-run with --yes to confirm up front, or with --dry-run to preview the changes.',
        promptClosed: 'The prompt was closed before an answer was given. Nothing has been changed.',
        promptClosedMidRun: 'A prompt was closed part-way through. Steps already completed stay done; run `uds uninstall` again to finish.'
      }
    }
  },

  'zh-tw': {
    // Common labels
    recommended: '推薦',
    advanced: '進階',
    checkboxHint: '（空格選擇、A 全選/取消、Enter 確認）',
    listHint: '（使用方向鍵選擇，Enter 確認）',

    // 更新通知
    updateNotice: {
      header: '有新版本可用',
      command: 'npm update -g universal-dev-standards（或 yarn global upgrade / pnpm update -g）',
      disableHint: '設定 UDS_NO_UPDATE_CHECK=1 可關閉',
      newFeatures: '新版有 {count} 項新功能可開，升級後執行 `uds check` 查看'
    },

    // XSPEC-537：新功能登記表（`cli/opt-in-features.json`）。每一列自己那句話前後的字。
    optInHints: {
      line: 'ℹ {description}開啟：{enable}。不要再提示：{dismiss}（會把選擇記在 manifest）。',
      defaultOnNote: '（將於 {version} 起預設開啟。）',
      registryUnreadable: '! 讀不到新功能清單（{error}）。這個專案還沒開的新功能目前列不出來；不影響這個指令的結果。',
      dismissedRecorded: '已記錄：這個專案之後不會再被問到「{code}」。開啟該功能時這筆記錄會自動清掉：{enable}',
      dismissedWouldRecord: '會記錄：這個專案之後不會再被問到「{code}」（--plan 不寫入）。',
      dismissUnknown: '沒有「{code}」這個新功能。已登記的代號：{codes}',
      dismissNoManifest: '無法記錄這個選擇：這個專案沒有可讀的 .standards/manifest.json。'
    },

    // 看板 #77（XSPEC-516 後續）：檔案或資料夾步驟失敗、但原因不是程式錯誤的兩種情況：短暫的檔案鎖，或真的權限不足。
    // 由 src/utils/transient-fs.js 使用；{placeholders} 在那裡填入。
    fsErrors: {
      couldNot: {
        copy: '無法複製「{source}」到「{path}」',
        createFolder: '無法建立資料夾「{path}」',
        generic: '無法{action}「{path}」'
      },
      what: { file: '檔案', folder: '資料夾' },
      locked: '{lead}：{what}被其他程式鎖住（{code}）。UDS 試了 {attempts} 次、共 {seconds} 秒，鎖都沒有解開。' +
        '可能的原因：防毒軟體即時掃描、Windows 搜尋索引、雲端同步軟體（OneDrive、Dropbox），或正開著這個檔案的編輯器。' +
        '請關掉正在使用它的程式，或把專案資料夾加入防毒軟體的排除清單，然後再執行一次指令。（原始錯誤：{original}）',
      permissionDenied: '{lead}：權限不足（{code}）。這看起來是權限問題，不是暫時的檔案鎖定。{tried}{found}' +
        '請檢查：{check}修好權限後，再執行一次指令。（原始錯誤：{original}）',
      permissionTried: 'UDS 試了 {attempts} 次、共 {seconds} 秒，錯誤都沒有變。',
      permissionFound: 'UDS 實際檢查的結果：{reason}。',
      checkFile: '（1）檔案沒有被設成唯讀；（2）你的帳號可以讀取來源，也可以寫入該檔案與它所在的資料夾（擁有者與權限；Windows 請看資料夾內容的「安全性」索引標籤）；（3）該資料夾不在唯讀磁碟或受保護的位置。',
      checkFolder: '（1）該資料夾或它的上一層沒有被設成唯讀；（2）你的帳號可以在上一層資料夾裡建立資料夾（擁有者與權限；Windows 請看上一層資料夾內容的「安全性」索引標籤）；（3）上一層不在唯讀磁碟或受保護的位置。',
      reasons: {
        sourceUnreadable: '來源「{source}」無法開啟讀取（{code}）',
        targetUnwritable: '「{path}」無法開啟寫入（{code}）：它是唯讀，或這個帳號沒有寫入權限',
        folderUnwritable: '無法在資料夾「{folder}」裡建立檔案（{code}）',
        folderCannotBeMade: '無法在資料夾「{folder}」裡建立資料夾（{code}）'
      }
    },
    // XSPEC-458：UDS 有出貨、這個專案沒有的標準
    availableStandards: {
      title: '上游有、專案沒裝（{count} 個）',
      none: '上游有、專案沒裝：沒有。UDS 預設安裝的標準，這個專案都已經有了。',
      categoryLine: '{category}（{count}）',
      installHint: '要裝其中一個：uds update --apply --add-standard <id>（可重複旗標裝多個；先加 --plan 預覽）',
      othersLine: '上面沒列出的另有 {count} 個標準，屬於 `uds init` 從不安裝的類別（{breakdown}）；它們仍可用 --add-standard 指名安裝。',
      recommendedTitle: '建議安裝的 core 標準，尚未安裝（{count} 個）——選用：`uds init` 預設不裝',
      recommendedApply: '有 {count} 個建議安裝的 core 標準沒裝（{ids}）；它們是選用的（`uds init` 預設不裝）。用 uds update --plan 查看。',
      checkRecommended: '選用：有 {count} 個建議安裝的 core 標準未安裝（{ids}）— `uds init` 預設不裝；需要的話執行 `uds update --plan` 看安裝指令',
      frictionRecommended: '{count} 個建議安裝的 core 標準未安裝（選用）',
      applySummary: '上游有 {count} 個標準沒裝在這個專案（沒有為它們改動任何檔案）。',
      applyHint: '查看：uds update --plan    安裝其中一個：uds update --apply --add-standard <id>',
      checkLine: '上游有 {count} 個標準未安裝 — 執行 `uds update --plan` 查看',
      checkNone: '上游有、專案沒裝的標準：沒有（只計 `uds init` 預設會裝的）',
      addUnknown: '未知的標準 id「{id}」：不在登記表裡。最相近的 id：',
      addAlreadyInstalled: '「{id}」已安裝，不需要再加。',
      addOtherMeans: '「{id}」屬於 {category} 類，不是 .standards/ 裡的標準檔，--add-standard 不安裝它（它由語言、整合、範本的選項安裝）。',
      addNoSource: '「{id}」在這個專案的格式（{format}）下沒有來源檔，無法安裝。',
      addNothingDone: '沒有改動任何東西。執行 `uds update --plan` 看計畫的其餘部分。',
      addNeedsMode: '--add-standard 要搭配 --plan 或 --apply。例：uds update --apply --add-standard <id>',
      addCannotCombine: '--add-standard 不能與 {flag} 同時使用。',
      reportHeldBack: '沒有要送出的內容：上面「可用標準未安裝」那一項是給你自己處理的，不是給 UDS 維護者的回饋。',
      frictionStandard: '{count} 個可用標準未安裝',
      frictionSuggestion: '執行 `uds update --plan` 查看；用 `uds update --apply --add-standard <id>` 安裝其中一個'
    },

    // dev-platform #310：標準宣告的強制掛鉤，以及它在這個專案有沒有接上
    decisionRecords: {
      askTitle: '架構決策紀錄：每份要寫多少「萬一選錯」的內容？',
      levels: {
        off: '關：不多寫，也不檢查',
        'hard-to-reverse': '只用在難回頭的決定：加寫會怎麼失敗、最強的反對意見、哪天回頭看什麼（多用的 token：尚未量測）',
        every: '每個決定都做：全部都寫這三件事（多用的 token：尚未量測）'
      },
      defaulted: '決策紀錄：難回頭的決定要加寫會怎麼失敗、最強的反對意見、哪天回頭看。多用的 token：尚未量測。更改：uds config set decisionRecords off|hard-to-reverse|every',
      nowSet: '決策紀錄已設為：',
      badValue: 'decisionRecords 只能是 off、hard-to-reverse 或 every。沒有做任何改動。',
      notInitialized: '這個專案沒有 .standards/manifest.json，請先執行 uds init。沒有做任何改動。',
      unreadable: '讀不懂 .standards/manifest.json（{why}）。沒有做任何改動。',
      notRecorded: '還沒選過（uds update 會問）',
      head: '[decision-records] docs/adr 有 {count} 份新增或改過的紀錄：{open} 處要看。這裡只查有沒有寫，不判斷寫得好不好。',
      missing: '{file}：沒寫：{items}',
      badDate: '{file}：「回頭看的日期」不是日期：{value}（請寫 YYYY-MM-DD）',
      confirm: '{file}：請確認。它標成容易回頭，內容卻提到「{word}」。',
      due: '{file}：{on} 起該回頭看了。當初的預期結果：{expected}',
      noVerdict: '{file}：寫了實際結果，還沒寫判斷檢討。',
      howToReview: '請寫「實際結果」，再寫「判斷檢討」：符合預期、判斷錯了，或判斷沒錯、運氣不好。',
      couldNotLook: '⚠ [decision-records] 沒有檢查：讀不到 docs/adr（{why}）',
      comma: '、',
      items: {
        reversibility: '能不能回頭（容易或難）',
        cause: '最可能的失敗原因',
        leadsTo: '接著會引起什麼',
        objection: '最強的反對意見',
        whyStill: '為什麼仍然這樣選',
        assumptions: '靠哪些假設',
        expected: '預期結果',
        reviewOn: '回頭看的日期'
      }
    },
    endingReport: {
      hint: '固定三段：已開啟。改過檔或跑過指令的回合，結尾要寫做了什麼、有沒有壞掉、要你做什麼（Claude Code、Codex；英文與繁體中文）。關閉：uds config set threePartReport off',
      turnedOn: '固定三段：已開啟，下一個回合生效。需要已安裝回合結束掛鉤（uds update --with-hooks）。',
      turnedOff: '固定三段：已關閉。收尾表是另一個設定（blockerTable），沒有改動。',
      badValue: 'threePartReport 只能是 on 或 off。沒有做任何改動。'
    },
    endingTable: {
      hint: '收尾表：已開啟。改過檔或跑過指令的回合，結尾要用表格寫明每件事卡在誰身上（Claude Code、Codex；英文與繁體中文）。關閉：uds config set blockerTable off',
      turnedOn: '收尾表：已開啟，下一個回合起生效。需要裝有回合結束掛鉤（uds update --with-hooks）。',
      turnedOff: '收尾表：已關閉。「說了下一步卻沒做」的檢查不受影響。',
      badValue: 'blockerTable 只能是 on 或 off。沒有做任何改動。',
      unreadable: '讀不懂 .uds/config.json（{why}）。沒有做任何改動。'
    },
    hookWiring: {
      entryLine: '{event}{matcher} -> {script}   （標準：{standard}，severity：{severity}）',
      shortLine: '{tool}：{event}{matcher} -> {script}，severity：{severity}',
      planTitle: '    將接上的掛鉤（{count} 條）：',
      applyTitle: '    已接上的掛鉤（{count} 條）：',
      noteAlreadyWired: ' [已接上，不動]',
      notWiredStandards: '    未接上：{count} 個帶 hook 的標準沒有安裝在這個專案（{standards}）。要接就先安裝：uds update --add-standard <id>',
      severityUnknown: '未宣告',
      checkTitle: 'ℹ [hooks] 有 {count} 個已安裝的標準宣告了強制掛鉤，但在這個專案沒有接上：',
      checkLine: '  - {tool}: {line} — {reason}',
      reasonNoConfig: '{config} 裡沒有這一條',
      reasonNoScript: '{script} 沒有安裝',
      reasonBoth: '{config} 裡沒有這一條，{script} 也沒有安裝',
      checkFix: '  掛鉤沒跑之前，這個標準只是一段說明，不是強制。安裝：uds update --with-hooks（先預覽：uds update --plan --with-hooks）。這一行不影響合規判定。',
      checkAllWired: '已安裝標準宣告的強制掛鉤：{count} 條全部已接上',
      addHint: 'ℹ {standard} 宣告了強制掛鉤：{hooks}。--add-standard 只安裝標準檔；掛鉤沒有裝，所以在它裝上之前，這個標準只是一段說明，不是強制。安裝掛鉤：uds update --with-hooks（先預覽：uds update --plan --with-hooks）'
    },

    // Sweep Command
    sweep: {
      title: '自動清理：程式碼整理',
      description: '正在掃描變更的檔案，檢查除錯程式碼和品質問題...',
      scanning: '正在掃描變更的檔案...',
      scanComplete: '掃描完成',
      summaryTitle: '摘要',
      filesScanned: '掃描檔案數',
      issuesFound: '發現問題數',
      issuesFixed: '已修復問題數',
      issuesByType: '問題類型統計',
      fileDetails: '檔案詳情',
      dryRunHint: '這是預覽模式。使用 --fix 套用變更。',
      example: '範例',
      noIssues: '沒有發現問題。您的程式碼很乾淨！',
      reportSaved: '報告已儲存至',
      error: '清理失敗'
    },

    // Spec Command (Micro-Spec)
    spec: {
      noIntent: '錯誤：請提供意圖描述。',
      example: '範例',
      createTitle: '微規格生成',
      analyzing: '正在分析您的意圖...',
      generating: '正在生成微規格...',
      generated: '微規格已生成',
      confirmQuestion: '您想如何處理？',
      confirm: '確認並繼續',
      edit: '編輯規格',
      skip: '跳過（保留為草稿）',
      discard: '放棄',
      confirmed: '規格已確認，準備實作！',
      editHint: '編輯規格於：',
      confirmLater: '準備好後執行 `uds spec confirm <id>`',
      discarded: '規格已放棄。',
      savedAsDraft: '規格已儲存為草稿。',
      autoConfirmed: '規格已自動確認。',
      savedTo: '已儲存至',
      specId: '規格 ID',
      error: '生成規格失敗',
      listTitle: '微規格列表',
      noSpecs: '沒有找到微規格。',
      statusUnparsed: '格式：SDD（狀態未解析）',
      createHint: '使用以下命令建立：uds spec create "您的意圖"',
      total: '總計',
      noId: '錯誤：請提供規格 ID。',
      notFound: '找不到規格：',
      archived: '規格已成功歸檔。',
      deleteConfirm: '確定要刪除此規格嗎？',
      deleteCancelled: '刪除已取消。',
      deleted: '規格已刪除。'
    },

    // Display Language (first prompt - English only since language not yet selected)
    displayLanguage: {
      title: 'Display Language',
      description: '選擇 CLI 訊息和 AI Agent 指示的語言',
      question: 'Select display language:',
      choices: {
        en: 'English',
        'zh-tw': '繁體中文 (Traditional Chinese)',
        'zh-cn': '简体中文 (Simplified Chinese)'
      },
      explanations: {
        en: '  → CLI messages and AI Agent instructions will be in English',
        'zh-tw': '  → CLI 訊息和 AI Agent 指示將使用繁體中文',
        'zh-cn': '  → CLI 消息和 AI Agent 指示将使用简体中文'
      }
    },

    // Content Mode
    contentMode: {
      title: '內容模式:',
      description: '控制 AI 助手的配置檔中嵌入多少規範內容',
      description2: '（影響 Claude Code CLAUDE.md, Cursor .cursorrules, Copilot 指示檔等）',
      question: '選擇內容模式：',
      labels: {
        index: '標準',
        minimal: '最小化'
      },
      choices: {
        index: '摘要 + 任務對照表，AI 知道何時讀哪個規範',
        minimal: '僅檔案參考，適合搭配 Skills 使用'
      },
      explanations: {
        index: [
          '  → 包含規則摘要 + MUST/SHOULD 任務對照表',
          '  → AI 能判斷「做什麼任務時要讀哪個規範」',
          '  → 平衡 Context 使用量和合規程度'
        ],
        minimal: [
          '  → 僅包含 .standards/ 檔案清單',
          '  → AI 需要主動讀取規範檔案',
          '  → 適合搭配 Skills（Skills 會提供即時指引）'
        ]
      }
    },

    // Adoption Level
    level: {
      title: '採用等級:',
      description: '選擇要採用的標準數量，等級越高涵蓋越完整',
      question: '選擇採用等級：',
      labels: {
        1: 'Level 1: 入門',
        2: 'Level 2: 專業',
        3: 'Level 3: 完整'
      },
      choices: {
        1: '提交規範、反幻覺、簽入檢查等 6 項核心',
        2: '加入測試、Git 流程、錯誤處理共 12 項',
        3: '含版本控制、日誌、SDD 全部 16 項'
      },
      details: {
        1: [
          '  包含：commit-message, anti-hallucination, checkin-standards,',
          '        code-review-checklist, changelog, versioning'
        ],
        2: [
          '  包含 Level 1 全部，加上：',
          '        testing, git-workflow, error-code, logging, documentation, naming'
        ],
        3: [
          '  包含 Level 1+2 全部，加上：',
          '        spec-driven-development, test-completeness, api-design, security'
        ]
      }
    },

    // Standards Format
    format: {
      title: '標準格式:',
      description: '選擇標準檔案的格式，影響 AI 讀取效率和人類可讀性',
      question: '選擇標準格式：',
      labels: {
        ai: '精簡',
        human: '詳細',
        both: '兩者'
      },
      choices: {
        ai: 'YAML 格式，token 少，AI 解析快',
        human: '完整 Markdown，含範例說明，適合團隊學習',
        both: '兩種都裝，AI 用 YAML，人用 Markdown'
      },
      explanations: {
        ai: '  → 檔案較小（約 50% token），AI 處理效率高',
        human: '  → 包含完整範例和說明，適合新成員學習規範',
        both: '  → 檔案數量加倍，但兼顧 AI 效率和人類可讀性'
      }
    },

    // Standards Scope
    scope: {
      title: '標準安裝範圍:',
      description: '選擇要安裝多少標準檔案到專案中',
      description2: '（已安裝 Skills，可選擇精簡安裝）',
      question: '選擇安裝範圍：',
      labels: {
        minimal: '精簡',
        full: '完整'
      },
      choices: {
        minimal: '只裝參考文件，Skills 即時提供任務導向指引',
        full: '安裝全部標準檔案，不僅只依賴 Skills'
      },
      explanations: {
        minimal: [
          '  → .standards/ 只包含參考文件（約 6 個檔案）',
          '  → Skills 會在你執行任務時提供即時指引'
        ],
        full: [
          '  → .standards/ 包含全部標準（約 16 個檔案）',
          '  → 即使 Skills 不可用也能查閱完整規範',
          '  → 注意：檔案越多，AI Context Window 使用量越大'
        ]
      }
    },

    // Git Workflow
    gitWorkflow: {
      title: 'Git 工作流程:',
      description: '選擇分支策略，影響團隊協作和發布流程',
      question: '選擇 Git 分支策略：',
      labels: {
        'github-flow': 'GitHub Flow',
        gitflow: 'Gitflow',
        'trunk-based': 'Trunk-Based'
      },
      choices: {
        'github-flow': '簡單 PR 流程，適合持續部署',
        gitflow: 'develop/release 分支，適合定期發布',
        'trunk-based': '直接提交 main + feature flags，適合成熟 CI/CD'
      },
      details: {
        'github-flow': [
          '  → main + feature branches，透過 PR 合併',
          '  → 適合：小團隊、持續部署、Web 應用'
        ],
        gitflow: [
          '  → main + develop + feature/release/hotfix branches',
          '  → 適合：大型專案、排程發布、需要多版本維護'
        ],
        'trunk-based': [
          '  → 主要在 main 開發，用 feature flags 控制功能',
          '  → 適合：成熟 CI/CD、高頻部署、資深團隊'
        ]
      }
    },

    // Release Mode
    // `uds init` 選填 uds.project.yaml 步驟的提問（XSPEC-482 R13：原本每種語言都是英文）。
    projectContract: {
      confirmCreate: '要建立 uds.project.yaml（專案指令契約）嗎？',
      title: '📋 專案指令契約（uds.project.yaml）',
      intro1: '告訴 UDS 這個專案如何執行標準指令（與程式語言無關）。',
      intro2: '按 Enter 接受建議值，或自行輸入。留空代表略過。',
      detected: '偵測到的建議值：',
      alreadyExists: 'uds.project.yaml 已存在。',
      keptSections: '這些區段會原封不動保留：{sections}。',
      noOtherSections: '它沒有其他區段。',
      updateQuestion: '要更新現有 uds.project.yaml 裡的指令（test、lint、build、security）嗎？{kept}',
      replaceQuestion: '現有的 uds.project.yaml 無法當成 YAML 讀取，所以其中內容都無法保留。要整份取代嗎？',
      skippedKeeping: '已略過——保留現有的 uds.project.yaml',
      commandOptional: '{intent} 指令（選填）：',
      commandDefault: '{intent} 指令（預設：{value}）：',
      noneEntered: '沒有輸入任何指令——未建立 uds.project.yaml。',
      updated: '✔ uds.project.yaml 已更新（其他區段維持原樣）',
      created: '✔ 已建立 uds.project.yaml',
      path: '路徑：{path}'
    },
    releaseMode: {
      title: '發布模式:',
      description: '選擇發布模式，影響版本如何發布',
      question: '選擇發布模式：',
      choices: {
        'ci-cd': 'CI/CD 自動發布（GitHub Actions、GitLab CI 等）',
        manual: '手動打包部署（RC 工作流程）',
        hybrid: 'CI 建置 + 手動部署'
      },
      details: {
        'ci-cd': [
          '  → 自動化：推送 tag → CI 建置 → 發布',
          '  → 適合：開源專案、npm/PyPI 套件、SaaS'
        ],
        manual: [
          '  → 打包 → 部署到測試機 → 測試 → 晉升到正式機',
          '  → 適合：地端部署、隔離環境、手動 QA'
        ],
        hybrid: [
          '  → CI 建置產物，但部署是手動的',
          '  → 適合：受監管產業、多階段審核'
        ]
      }
    },

    // Merge Strategy
    mergeStrategy: {
      title: '合併策略:',
      description: '選擇合併策略，影響 Git 歷史紀錄的呈現方式',
      question: '選擇合併策略：',
      labels: {
        squash: 'Squash',
        'merge-commit': 'Merge Commit',
        'rebase-ff': 'Rebase + FF'
      },
      choices: {
        squash: '每個 PR 一個 commit，歷史乾淨',
        'merge-commit': '保留完整分支歷史，建立合併 commit',
        'rebase-ff': '線性歷史，需要 rebase，進階'
      },
      details: {
        squash: [
          '  ✓ 歷史乾淨，容易回滾',
          '  ✗ 遺失分支中的個別 commit 細節'
        ],
        'merge-commit': [
          '  ✓ 保留完整開發歷史，可追溯',
          '  ✗ 歷史較複雜，有合併分岔'
        ],
        'rebase-ff': [
          '  ✓ 完全線性歷史，最乾淨',
          '  ✗ 需要團隊熟悉 rebase 操作'
        ]
      }
    },

    // Test Levels
    testLevels: {
      title: '測試覆蓋:',
      description: '選擇要包含的測試層級（測試金字塔）',
      description2: '百分比為建議的覆蓋率比例',
      question: '選擇測試層級：',
      labels: {
        'unit-testing': '單元測試',
        'integration-testing': '整合測試',
        'system-testing': '系統測試',
        'e2e-testing': 'E2E 測試'
      },
      choices: {
        unit: '測試個別函式，快速回饋',
        integration: '測試元件互動、API 呼叫',
        system: '測試完整系統行為',
        e2e: '測試使用者流程（透過 UI）'
      },
      pyramid: [
        '  測試金字塔 (Test Pyramid):',
        '        /\\         ← E2E (少量，慢)',
        '       /  \\        ← System',
        '      /────\\       ← Integration',
        '     /──────\\      ← Unit (大量，快)'
      ]
    },

    // Content Mode Change (configure)
    contentModeChange: {
      currentMode: '目前模式:',
      warning: '變更 Content Mode 將重新生成所有 AI 工具設定檔',
      explanations: {
        index: '  → AI 會根據任務對照表判斷何時讀取規範',
        minimal: '  → AI 需主動讀取規範，建議搭配 Skills'
      }
    },

    // AGENTS.md 通用輸出
    agentsMdPrompt: {
      title: 'AGENTS.md（通用標準）',
      description: 'AGENTS.md 是 AAIF 管理的開放標準，60K+ 開源專案採用。',
      description2: '生成後，Copilot、Jules、Codex 等工具可自動讀取您的專案標準。',
      question: '是否生成 AGENTS.md 作為通用標準摘要？'
    },

    // AI Tools Selection
    aiTools: {
      title: 'AI 開發工具',
      description: '選擇你在此專案中使用的 AI 程式助手',
      question: '你使用哪些 AI 工具？',
      separators: {
        dynamicSkills: '── 動態 Skills ──',
        staticRules: '── 靜態規則檔案 ──',
        agentsMd: '── AGENTS.md 工具 ──',
        gemini: '── Gemini 工具 ──'
      },
      choices: {
        claudeCode: '',
        none: '無 / 跳過'
      }
    },

    // Skills Installation Location
    skillsLocation: {
      title: 'Skills 安裝位置:',
      description: '選擇 Skills 的安裝位置',
      descriptionWithTools: 'Skills 將支援:',
      question: 'Skills 要安裝在哪裡？',
      questionMulti: '選擇要安裝 Skills 的位置：',
      marketplaceWarning: 'Claude Code Skills 已透過 Marketplace 安裝',
      coexistNote: '檔案安裝將與 Marketplace 版本並存',
      separatorFileInstall: '── 或選擇檔案安裝位置 ──',
      validationNoMix: '選擇「跳過」時不能同時選擇其他選項',
      installCount: '將安裝 Skills 到 {count} 個位置',
      gitSharingHint: '提示：將 .claude/skills/ 加入版控，即可與團隊共享',
      choices: {
        marketplace: '技能改由外掛提供，這個專案不會寫入任何技能檔',
        userLevel: '使用者層級',
        projectLevel: '專案層級',
        user: '跨專案共享',
        project: '僅限此專案',
        none: '不安裝 Skills'
      },
      explanations: {
        marketplace: '  → 只支援 Claude Code、只有英文技能文字、只跟正式版\n  → 專案內不放檔案\n  → 執行: /plugin install universal-dev-standards@asia-ostrich',
        user: '  → Skills 可在所有專案中使用',
        project: '  → 建議將 .claude/skills/ 加入 .gitignore',
        none: '  → 完整標準將複製到 .standards/'
      },
      warnings: {
        duplicateLevel: '同一 Agent 同時選了兩個層級，保留專案層級（可透過 Git 分享）'
      }
    },

    // Marketplace Installation Guide
    marketplaceInstall: {
      claudeCodeTip: '下方已預先勾選：把技能裝進這個專案（主要路徑）。Claude Code 另有外掛，是有限制的替代方式（只支援 Claude Code、只有英文技能文字、只跟正式版、專案內不放檔案）。要用外掛，請取消下方所有勾選，再執行：',
      guide: '請在 Claude Code 中執行以下指令：',
      note: '安裝完成後，Skills 將自動載入並保持更新。',
      alreadyInstalled: 'Marketplace 外掛已安裝。',
      version: '版本'
    },

    // Commands Installation
    commandsInstallation: {
      title: '斜線命令安裝',
      description: '以下 AI Agent 支援斜線命令：',
      question: '選擇要安裝斜線命令的 AI Agent',
      questionMulti: '選擇要安裝斜線命令的位置：',
      installCount: '將為 {count} 個 AI Agent 安裝 15 個斜線命令',
      validationNoMix: '無法同時選擇「跳過」和其他選項',
      gitSharingHint: '提示：將 .claude/commands/ 加入版控，即可與團隊共享',
      choices: {
        skip: '跳過（使用 Skills 替代）',
        userLevel: '使用者層級',
        projectLevel: '專案層級'
      },
      explanations: {
        user: '  → 命令適用於您所有的專案',
        project: '  → 命令僅適用於此專案'
      },
      warnings: {
        duplicateLevel: '同一 Agent 同時選了兩個層級，保留專案層級（可透過 Git 分享）'
      }
    },

    // Output Language
    outputLanguage: {
      title: '產出語言:',
      description: '選擇 AI 產出的語言',
      question: '選擇產出語言：',
      choices: {
        english: '標準國際格式',
        chinese: '適合中文團隊',
        bilingual: '英文和中文並用'
      },
      labels: {
        english: 'English',
        chinese: '繁體中文',
        bilingual: '雙語'
      }
    },

    // Install Mode
    installMode: {
      question: '選擇安裝模式：',
      choices: {
        skills: '使用 Claude Code Skills',
        full: '安裝所有標準，不使用 Skills'
      },
      explanations: {
        skills: [
          '  → Skills 將安裝到 ~/.claude/skills/',
          '  → 僅靜態標準會複製到 .standards/'
        ],
        full: [
          '  → 所有標準將複製到 .standards/',
          '  → 不安裝 Skills'
        ]
      }
    },

    // Adoption Level (configure)
    adoptionLevelConfig: {
      title: 'Adoption Level:',
      currentLevel: '目前等級:',
      question: '選擇新的採用等級：',
      choices: {
        1: '6 項核心標準',
        2: '12 項標準',
        3: '全部 16 項標準'
      },
      warnings: {
        upgrade: '⚠ 升級等級將新增標準檔案',
        downgrade: '⚠ 降級等級不會移除現有檔案',
        downgradeHint: '  如有需要，請手動從 .standards/ 移除檔案'
      }
    },

    // Methodology
    methodology: {
      title: '開發方法論:',
      experimental: '⚠️  [實驗性] 此功能將在 v4.0 重新設計',
      description: '選擇指導開發流程的方法論',
      question: '你想使用哪種開發方法論？',
      labels: {
        tdd: 'TDD',
        bdd: 'BDD',
        sdd: 'SDD',
        atdd: 'ATDD',
        none: '無'
      },
      choices: {
        tdd: '測試驅動開發 (Red → Green → Refactor)',
        bdd: '行為驅動開發 (Given-When-Then)',
        sdd: '規格驅動開發 (先規格、後程式)',
        atdd: '驗收測試驅動開發',
        none: '不使用特定方法論'
      }
    },

    // AI Tools Management
    manageAITools: {
      title: 'AI 工具管理:',
      currentlyInstalled: '目前已安裝:',
      none: '無',
      question: '你想做什麼？',
      choices: {
        add: '新增 AI 工具',
        remove: '移除現有 AI 工具',
        view: '檢視目前的 AI 工具',
        cancel: '取消'
      },
      installedTitle: '已安裝的 AI 工具:',
      noTools: '未安裝任何 AI 工具',
      allInstalled: '所有 AI 工具都已安裝！',
      noToolsToRemove: '沒有可移除的 AI 工具！',
      selectToAdd: '選擇要新增的 AI 工具:',
      selectToRemove: '選擇要移除的 AI 工具:'
    },

    // Skills Update
    skillsUpdate: {
      upToDate: '✓ 所有 Skills 安裝都是最新的',
      title: 'Skills 有可用更新:',
      projectLevel: '專案層級 (.claude/skills/):',
      userLevel: '使用者層級 (~/.claude/skills/):',
      question: '你想做什麼？',
      choices: {
        both: '更新所有 Skills 安裝',
        project: '僅更新 .claude/skills/',
        user: '僅更新 ~/.claude/skills/',
        skip: '保持目前版本'
      }
    },

    // Integration Configuration
    integration: {
      // promptIntegrationMode
      mode: {
        title: '整合設定:',
        description: '設定 AI 助手規則檔的產生方式（影響 CLAUDE.md, .cursorrules, GEMINI.md 等）',
        question: '你想如何設定整合檔案？',
        labels: {
          default: '預設',
          custom: '自訂',
          merge: '合併'
        },
        choices: {
          default: '使用標準規則集',
          custom: '選擇要包含的特定規則',
          merge: '與現有規則檔案合併'
        }
      },
      // promptRuleCategories
      categories: {
        title: '規則類別:',
        description: '選擇要包含在整合檔案中的標準',
        question: '選擇規則類別：',
        validation: '請至少選擇一個類別'
      },
      // Category labels for display
      categoryLabels: {
        'anti-hallucination': '反幻覺協議',
        'commit-standards': '提交訊息標準',
        'code-review': '程式碼審查',
        testing: '測試標準',
        documentation: '文件標準',
        'git-workflow': 'Git 工作流程',
        'error-handling': '錯誤處理',
        'project-structure': '專案結構'
      },
      // promptLanguageRules
      languageRules: {
        title: '語言特定規則:',
        description: '包含程式語言特定的編碼標準',
        question: '包含語言特定規則：'
      },
      // promptExclusions
      exclusions: {
        title: '自訂排除:',
        description: '指定要排除執行的規則或模式',
        question: '是否要新增自訂排除？',
        inputPrompt: '輸入排除模式（用逗號分隔）：'
      },
      // promptCustomRules
      customRules: {
        title: '專案特定規則:',
        description: '新增專案特定的自訂規則',
        question: '是否要新增專案特定的自訂規則？',
        inputPrompt: '輸入自訂規則（留空結束）：'
      },
      // promptMergeStrategy (for integration files)
      mergeStrategy: {
        title: '偵測到現有規則:',
        description: '選擇如何處理現有規則',
        question: '如何處理現有規則？',
        choices: {
          append: '在現有規則後新增',
          merge: '智慧合併（避免重複）',
          overwrite: '以新規則取代',
          keep: '保留現有，跳過安裝'
        }
      },
      // promptDetailLevel
      detailLevel: {
        title: '規則詳細程度:',
        description: '選擇產生規則的詳細程度',
        question: '選擇規則詳細程度：',
        choices: {
          minimal: '僅基本規則（約 50 行）',
          standard: '平衡覆蓋（約 150 行）',
          comprehensive: '完整文件（約 300+ 行）'
        },
        labels: {
          minimal: '精簡',
          standard: '標準',
          comprehensive: '詳盡',
          complete: '完整'
        }
      },
      // promptRuleLanguage
      ruleLanguage: {
        question: '選擇規則文件語言：',
        choices: {
          en: 'English',
          zhTw: '繁體中文',
          bilingual: '雙語'
        }
      },
      // Other messages
      noExistingFile: '找不到現有規則檔案，使用預設模式。'
    },

    // Unified config menu (uds config with no arguments)
    config: {
      menuQuestion: '你要設定什麼？',
      menuProjectSettings: '專案設定（等級、AI 工具、Skills、格式、工作流程...）',
      menuPreferences: '偏好設定（UI 語言、HITL 閾值、Vibe Coding）',
      menuShowConfig: '顯示目前設定（JSON）',
      // Preferences / Vibe Coding init
      initTitle: 'UDS 設定精靈',
      initQuestion: '你要設定什麼？',
      vibeMode: 'Vibe Coding 模式 - AI 輔助開發',
      missionMode: 'Mission 模式 - 目標導向開發',
      customMode: '自訂 - 個別設定選項',
      customHint: '使用：uds config set <key> <value>',
      vibeModeTitle: 'Vibe Coding 設定',
      vibeModeDesc: '設定 UDS 以進行自然語言驅動開發',
      selectPreset: '選擇預設方案：',
      presets: {
        relaxed: {
          name: '寬鬆（原型/黑客松）',
          description: '最大速度、最少中斷。適合快速原型開發。'
        },
        balanced: {
          name: '平衡（推薦）',
          description: '速度與安全的良好平衡。確認關鍵操作。'
        },
        strict: {
          name: '嚴格（正式環境）',
          description: '最大安全性。確認大多數操作。適合正式程式碼。'
        }
      },
      applyingPreset: '套用預設方案：',
      confirmApply: '套用這些設定？',
      cancelled: '設定已取消。',
      vibeEnabled: 'Vibe Coding 模式已啟用！',
      nextSteps: '後續步驟：',
      useSpec: '產生規格：',
      useSweep: '清理程式碼：',
      useQuickstart: '探索工作流程範例：',
      // Display Language
      displayLanguageOption: '顯示語言 - 變更 UI 語言',
      currentLanguage: '目前語言',
      noLanguageChange: '語言未變更。',
      languageUpdated: '顯示語言已更新！',
      regenerateForLanguage: '是否重新產生 AI 工具整合檔案以使用新語言？'
    },

    // Command output messages
    commands: {
      personal: {
        needsGit: '--personal 要透過 git 隱藏檔案，但這個資料夾不在 git 儲存庫裡。沒有安裝任何東西。',
        conflict: '--personal 只寫 CLAUDE.local.md，不能和 --claude-target project 或 --content-layout layered 一起用。沒有安裝任何東西。',
        leftAlone: '團隊已提交這些檔案，所以沒有動：{files}。只讀這些檔案的工具不會拿到 UDS 的指示。',
        hidden: '✓ 個人安裝：UDS 剛產生的 {count} 個檔案不會出現在 git 狀態裡。已加入 {file}：',
        removed: '已從 {file} 移除 UDS 的清單。',
        trackedChanged: '⚠ 這個指令改到了團隊已提交的檔案，提交前請用 `git diff` 看過：',
        failed: '✗ 無法更新 git 裡的個人檔案清單：{error}'
      },
      // XSPEC-500：skill 依哪一個能力層組合（fast／standard／capable）
      capabilityTier: {
        tierDescriptions: {
          fast: 'fast：照字面執行的模型，需要把步驟寫出來',
          standard: 'standard：一般用途的模型（預設）',
          capable: 'capable：上限高的模型，給目標與約束比給步驟清單做得更好'
        },
        sources: {
          flag: '--capability-tier',
          'install-yaml': '.uds/install.yaml',
          calibration: '校準標籤',
          asked: '你的回答',
          default: '預設'
        },
        askTitle: '你搭配這些 skill 使用的模型屬於哪個能力層？（不由型號名稱決定，只有校準量得出來）',
        modelDetected: 'ℹ {tool} 設定的模型是「{model}」。這只告訴 UDS 你用哪個模型，不決定能力層。',
        initNonInteractive: 'ℹ 能力層：standard（預設：沒有任何設定說要別的）。要選別的，用 --capability-tier <fast|standard|capable>，或在 .uds/model-calibration.yaml 放校準標籤。',
        initChosen: '能力層：{tier}（{source}）',
        invalidTier: '✗ 不認得的能力層「{value}」（來源：{source}）。請用 fast、standard、capable 其中之一。',
        ignoredFlag: '! --capability-tier 只在搭配 --plan 或 --apply 時生效；這裡被忽略。',
        pending: '! 有一項能力層變更待處理：{from} → {to}（{source}）。執行 `uds update --plan` 看會改寫哪些 skill，再執行 `uds update --apply`。',
        planHeader: '能力層：{from} → {to}（來源：{source}）',
        planRewrites: '  將改寫 {count} 個 skill：{skills}',
        planRewritesNone: '  skill 內容沒有變動：沒有任何 skill 出貨不同的 {to} 層。只把這個選擇記進 manifest。',
        planLocalKept: '  你放在 .uds/skill-overlays/ 的自訂覆蓋層會保留，並排在最後。',
        confirmRecord: '要記錄這項能力層變更（{from} → {to}）嗎？',
        labelStale: '! 校準標籤 {file} 已有 {days} 天（模型：{model}）。超過 {max} 天請重新量測。',
        labelMismatch: '! 校準標籤 {file} 是在「{labelModel}」上量的，但 {tool} 現在設的是「{model}」。換過模型請重新量測。',
        labelInvalid: '! 校準標籤 {file} 沒有採用：{reason}'
      },
      // Common messages used across commands
      common: {
        // git commit-msg hook（決策 659甲，看板 #225）：`uds init` / `uds update` / `uds check` 對它的說明
        commitMsgHookInstalled: '✓ 已安裝 git commit-msg hook（{file}）：不論用哪個 AI 工具（或沒用）提交，格式不合的提交訊息都會被擋下。可用 --no-git-hooks 關閉。',
        preCommitDisabled: 'pre-commit 檢查：已關閉（這個專案選擇不裝）。要重新開啟請執行 `uds update --git-hooks`。',
        preCommitRemoved: '✓ 已移除 UDS 的 pre-commit 檢查（{file}）。',
        preCommitWouldRemove: '將會移除 UDS 的 pre-commit 檢查（{file}）。',
        preCommitWouldInstall: '將會裝回 UDS 的 pre-commit 檢查。',
        preCommitKeptDisabled: '⚠ git hook 已關閉，但 {file} 裡仍有不是 UDS 寫入的內容會執行 UDS 檢查，所以沒有動它。',
        hooksPathUnset: '✓ 已取消 git core.hooksPath：它指向 .husky，而那裡已經沒有 hook。',
        hooksPathWouldUnset: '將會取消 git core.hooksPath：它指向 .husky，而那裡不會再有 hook。',
        commitMsgHookUpdated: '✓ 已把 git commit-msg hook（{file}）更新為這個 UDS 版本。',
        commitMsgHookCurrent: '✓ git commit-msg hook 已就位（{file}）',
        commitMsgHookWouldInstall: '將會安裝 git commit-msg hook（{file}）。',
        commitMsgHookWouldUpdate: '將會更新 git commit-msg hook（{file}）。',
        commitMsgHookDisabled: 'git commit-msg hook：已關閉（這個專案選擇不裝）。要重新開啟請執行 `uds update --git-hooks`。',
        commitMsgHookRemoved: '✓ 已移除 UDS 先前安裝的 git commit-msg hook（{file}）；這個專案的 git hook 已關閉。',
        commitMsgHookWouldRemove: '將會移除 UDS 安裝的 git commit-msg hook（{file}）。',
        commitMsgHookKeptDisabled: '⚠ git hook 已關閉，但 {file} 不是 UDS 寫入的原樣，所以沒有動它。',
        commitMsgHookYieldedExisting: '⚠ 沒有安裝 git commit-msg 檢查：{file} 已存在而且不是 UDS 的，所以原樣保留。要使用 UDS 的檢查，請自行在裡面加上這一行：universal-dev-standards check --commit-msg "$1"（本專案或 PATH 上需要已安裝 UDS CLI）。',
        commitMsgHookYieldedEdited: '⚠ git commit-msg 檢查維持原樣：{file} 帶有 UDS 標記，但在 UDS 寫入之後被改過。要換成最新版，請刪除該檔後執行 `uds update`。',
        commitMsgHookYieldedHooksPath: '⚠ 沒有安裝 git commit-msg 檢查：git core.hooksPath 設為「{path}」，那不是 UDS 管理的目錄。要使用 UDS 的檢查，請自行在那裡的 commit-msg hook 加上這一行：universal-dev-standards check --commit-msg "$1"（本專案或 PATH 上需要已安裝 UDS CLI）。',
        commitMsgHookNoGit: '略過 git commit-msg 檢查：這個資料夾不是 git 儲存庫。`git init` 之後請執行 `uds update --git-hooks`。',
        commitMsgHookUnknownDir: '⚠ 略過 git commit-msg 檢查：無法得知 git 在哪裡找 hook（git 是否已安裝？）。',
        commitMsgHookError: '✗ 無法寫入 git commit-msg hook（{file}）：{error}',
        commitMsgStatusActive: '✓ [commit-msg] git hook 運作中（{file}）：格式不合的提交訊息會被擋下。',
        commitMsgStatusDisabled: '· [commit-msg] git hook 已關閉：這個專案選擇不裝（--no-git-hooks）。要重新開啟請執行 `uds update --git-hooks`。',
        commitMsgStatusYielded: '⚠ [commit-msg] {file} 不是 UDS 的，也沒有執行 UDS 檢查，所以這裡 UDS 不檢查提交訊息。請自行在裡面加上這一行：universal-dev-standards check --commit-msg "$1"',
        commitMsgStatusNotInstalled: '⚠ [commit-msg] 這份 clone 沒有 git commit-msg hook（git hook 是每份 clone 各自一份），所以提交訊息沒有被檢查。開啟請執行 `uds update --git-hooks`（作用：提交訊息不是 <type>(<scope>): <subject> 就擋下提交），或執行 `uds update --dismiss-hint commit-msg-hook` 不再提醒。',
        commitMsgStatusNotInstalledDismissed: '· [commit-msg] 這份 clone 沒有 git commit-msg hook，提交訊息沒有被檢查（你已選擇不再提示）。',
        commitMsgStatusNotInstalledHooksPath: '⚠ [commit-msg] git core.hooksPath 是「{path}」，而那裡沒有任何 commit-msg hook 執行 UDS 檢查，所以提交訊息沒有被檢查。請自行在那裡的 commit-msg hook 加上這一行：universal-dev-standards check --commit-msg "$1"',
        localePackMissingTitle: '這份 UDS 裡沒有 {locale} 的技能文字，所以技能裝的是英文版。',
        localePackMissingLines: [
          '繁體與簡體中文文字都放在 UDS 的 npm 套件內（locales/ 資料夾），所以這不是網路問題：這份 UDS 不完整或已損毀。',
          '要取得 {locale} 文字，請重新安裝 UDS（npm install -g universal-dev-standards），再執行：uds update --apply --skills --locale {localeLower}'
        ],
        notInitialized: '✗ 此專案尚未初始化標準。',
        runInit: '執行 `uds init` 進行初始化。',
        couldNotReadManifest: '✗ 無法讀取 manifest 檔案。',
        newerThanThisUds: '— 比這個 uds 內建的 v{cli} 新；該升級的是 uds，不是專案',
        upgradeUdsHint: '請先升級 uds（npm i -g universal-dev-standards；beta 專案用 @beta）；用這個 uds 執行 `uds update` 會蓋掉較新的檔案。',
        downgradeRefused: '沒有寫入任何東西：這個專案由 UDS {project} 安裝，而你的 uds 是 {cli}（較舊）。',
        downgradeWhy: '用較舊的 uds 寫入，會把較舊的標準、Skills 與紀錄蓋在較新的上面。',
        downgradeFix: '請升級 uds：npm i -g universal-dev-standards@{project}   （或單次執行：npx universal-dev-standards@{project} {command}）',
        downgradeOverride: '若確定要回到較舊的版本，請加上 --allow-downgrade。',
        downgradePlanWarning: '這個專案由 UDS {project} 安裝，而你的 uds 是 {cli}（較舊）。下面的計畫是較舊的 uds 會做的事；--apply（以及其他會寫入的用法）會拒絕執行，除非你升級 uds 或加上 --allow-downgrade。',
        downgradeRollbackNote: '這個專案由 UDS {project} 安裝，而你的 uds 是 {cli}（較舊）。--rollback 依你的要求還原你選的備份。下次更新前請先升級 uds。',
        downgradeAllowed: '已開啟 --allow-downgrade：這個專案由 UDS {project} 安裝；你較舊的 uds {cli} 會寫在它上面，並把版本記錄成 {cli}。',
        downgradeCheckBehind: '你的 uds（{cli}）比這個專案使用的版本（{project}）舊。執行 `uds update` 之前請先升級 uds（npm i -g universal-dev-standards@{project}）；較舊的 uds 會蓋掉較新的檔案。',
        version: '版本',
        level: '等級',
        format: '格式',
        contentMode: '內容模式',
        aiTools: 'AI 工具',
        skills: 'Skills',
        methodology: '方法論',
        none: '無',
        yes: '是',
        no: '否',
        cancelled: '已取消',
        total: '總計',
        success: '成功',
        error: '錯誤',
        warning: '警告',
        tip: '提示'
      },

      // list command
      list: {
        title: '通用開發標準',
        errorLevelRange: '錯誤：等級必須是 1、2 或 3',
        showingLevel: '顯示等級',
        errorUnknownCategory: '錯誤：未知類別',
        validCategories: '有效類別：',
        category: '類別',
        appliesTo: '適用於',
        totalSummary: '項標準',
        withSkills: '含 Skills',
        referenceOnly: '僅參考',
        runInitHint: '執行 `uds init` 在專案中採用標準。',
        seeGuide: '參閱：https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md'
      },

      // deps command (XSPEC-456 R6)
      deps: {
        notApplicableNoPackageJson: '不適用：沒有 package.json，未檢查任何東西',
        notApplicableNoRuntimeDeps: '不適用：這個套件沒有宣告執行期相依，未檢查任何東西'
      },

      // skills command
      // `uds quickstart`（issue #344）。以 `uds ` 開頭的步驟指令放在 commands/quickstart.js，不翻譯；
      // 有 `comment` 的步驟是用 shell 註解寫法呈現的指引，要翻譯。
      quickstart: {
        title: 'UDS 快速上手指南',
        intro: '選擇一個流程，查看建議的指令：',
        prompt: '你想照哪個流程進行？',
        notATerminal: '這裡無法回答問題（不是終端機），所以列出全部流程。',
        tipAll: '提示：在終端機中執行「uds quickstart」可只挑選一個流程。',
        tipOne: '提示：依序執行每個指令。隨時執行「uds quickstart」可再看到這份指南。',
        workflows: {
          microSpec: {
            name: '快速規格 → 實作（微規格）',
            description: '簡單功能或修正用的輕量規格',
            steps: [
              { desc: '由需求描述建立微規格' },
              { desc: '確認規格，準備實作' },
              { comment: '在編輯器中實作', desc: '依照規格撰寫程式碼' },
              { desc: '封存已完成的規格' }
            ]
          },
          fullSdd: {
            name: '完整 SDD 規格流程（加強版）',
            description: '複雜功能適用的完整規格驅動開發',
            steps: [
              { comment: '使用 /sdd 技能', desc: '含審查的完整規格生命週期（見 `uds spec --help`）' },
              { desc: '建立規格並指定範圍' },
              { desc: '審查後確認規格' },
              { comment: '用 /derive → /tdd 實作', desc: '使用正向推導與 TDD' }
            ]
          },
          tdd: {
            name: '測試驅動開發（TDD）',
            description: '紅燈、綠燈、重構的循環',
            steps: [
              { comment: '用 /tdd 技能帶著做 TDD', desc: '在 AI 助手中走完紅燈、綠燈、重構' },
              { comment: '寫一個會失敗的測試（紅燈）', desc: '定義預期行為' },
              { comment: '讓測試通過（綠燈）', desc: '最小實作' },
              { comment: '改善程式碼（重構）', desc: '整理程式碼，同時不讓測試失敗' }
            ]
          },
          health: {
            name: '檢查專案健康狀態',
            description: '稽核標準遵循度與規格品質',
            steps: [
              { desc: '檢查標準檔案完整性' },
              { desc: '對正本與各語系版本執行 i18n lint 規則' },
              { desc: '深入的健康診斷' }
            ]
          }
        }
      },

      // 提交前「改了程式碼卻沒改測試」的檢查（utils/test-change-check.js，XSPEC-444 R2），issue #344。
      commitOutput: {
        head: 'UDS 檢查這次提交。標準 {version}，{files} 個檔案和安裝時相同。完整報告：執行 `uds check`',
        notices: '和專案有關，不是這次提交造成的（詳情執行 `uds check`）：',
        andMore: '……還有 {count} 項',
        moreFiles: '{files} 等，另有 {count} 個',
        warningsHead: '⚠ 這次提交的警告：{count} 項',
        item: '[{check}] {where}：{what} → {fix}',
        verdictWithWarnings: '⚠ 標準檔案完整，但有 {count} 項警告（列在上方），沒有擋下提交。',
        codeWithoutTest: '改了程式，沒有改測試',
        fixCodeWithoutTest: '補一個沒有這次改動就會失敗的測試，或在 {file} 的 "exempt" 寫下理由',
        unknownType: 'UDS 無法判斷這是不是程式',
        fixUnknownType: '在 {file} 寫明這種檔案（"sourceExtensions" 或 "nonCodeExtensions"）',
        fixPolicy: '更正這項設定',
        notChecked: '沒檢查成（{why}）',
        fixGit: '先排除 git 的錯誤，把改動暫存後執行 `uds check`',
        fixHistory: '取得完整的提交歷史，再執行 `uds check`',
        fixScanner: '執行 `node {rel}` 看錯誤內容',
        fixFinding: '修正它，或寫下這樣做的理由',
        foundByScanner: '掃描程式發現的問題',
        rules: {
          tautology: { what: '這個測試永遠不會失敗', fix: '拿程式真正回傳的值和預期的值比較' },
          'no-assertion': { what: '這個測試沒有檢查任何東西', fix: '對結果加上斷言' },
          'all-skipped': { what: '這個檔案的測試全部被跳過', fix: '把測試打開，或刪掉檔案並在提交訊息說明原因' },
          'empty-function': { what: '這個函式是空的', fix: '寫完它，或移除' },
          'not-implemented': { what: '這裡只寫了「尚未實作」', fix: '寫完它，或移除' },
          'stub-marker': { what: '程式裡留著佔位標記', fix: '寫完後刪掉標記' }
        },
        fixLoosened: '把檢查改回來；如果是檢查本身錯了，記在 {file} 並請別人核准',
        fixLoosenedOnRecord: '請作者以外的人在 pull request 核准',
        fixRequests: '修正這個檔案，讓它可以讀取',
        notLookedInto: 'UDS 沒有檢查這裡有沒有放寬檢查',
        fixNotLookedInto: '請自己和上一版比對',
        fixRead: '讓這個資料夾可以讀取',
        fixRecord: '把內容補上'
      },

      testChange: {
        couldNotRead: '⚠ [test-change] 無法讀取暫存的變更（{error}）；「有程式碼變更卻沒有測試」的檢查未執行。',
        blockedHead: '✗ [test-change] 已擋下：這個提交修改了 {count} 個程式碼檔案，卻沒有動到任何測試檔（XSPEC-444 R2，模式 "block"）。',
        warnHead: '⚠ [test-change] 這個提交修改了 {count} 個程式碼檔案，卻沒有動到任何測試檔（XSPEC-444 R2）。僅為警告，不會擋下提交。',
        listHeader: '修改了程式碼、卻沒有對應測試變更的檔案：',
        andMore: '... 另外還有 {count} 個',
        needsTest: '行為有變就需要一支「少了這個修改就會失敗」的測試。不是行為變更（產生的程式碼、帶有編輯的改名）嗎？',
        recordExemption: '把豁免與理由記在 {file}：  "exempt": [{ "pattern": "<glob>", "reason": "<原因>" }]',
        makeBlock: '要讓它改為擋下提交：在 {file} 設定 "mode": "block"。',
        unclassifiedHead: '⚠ [test-change] 有 {count} 個變更的檔案是 UDS 不認得的類型，因此無法判斷它們是不是程式碼（不會當作沒問題，也不會擋下提交）：',
        unclassifiedHow: '請在 {file} 說明它們是什麼："sourceExtensions": ["<副檔名>"]（程式碼）或 "nonCodeExtensions": ["<副檔名>"]（非程式碼）；測試檔用 "testPatterns"。',
        exemptHead: 'ℹ [test-change] 這些檔案免除測試要求，理由已記錄：',
        pureRename: '純改名，來自 {oldPath}（內容未變）',
        policyExemption: '政策豁免 "{pattern}"：{reason}',
        udsOwn: 'ℹ [test-change] 不列入：{count} 個由 UDS 安裝、之後沒有人改過的指令稿。'
      },

      layerInstall: {
        title: '各層檢查：',
        skipped: '依你的選擇不設定',
        willUse: '`uds check` 會執行你自己的 {tools}，對新問題提出警告；不改任何檔案',
        willAddEslint: '用 `{command}` 加入 ESLint，並寫入 {file}；`uds check` 會對新問題提出警告，不會擋下提交',
        willAddRuff: '為你已有的 Ruff 寫入 {file}；`uds check` 會對新問題提出警告，不會擋下提交',
        keepsOther: '你已經有 {tools}，UDS 維持原狀，不加任何東西',
        pnp: 'Yarn Plug\'n\'Play 沒有 node_modules，`uds check` 找不到 ESLint；請設定 `nodeLinker: node-modules`，或自己執行 ESLint',
        noRuff: '找不到 Ruff；請用專案慣用的方式安裝（例如 `uv add --dev ruff`、`poetry add --group dev ruff` 或 `pip install ruff`），再執行 `uds update --layers`',
        noLanguage: '沒有要設定的：這個資料夾不是 Node 或 Python 專案',
        notOffered: '7.3 尚未提供，不會設定任何東西',
        howToSkip: '不要設定：`uds init --no-layer 2`。之後要關閉：`uds config set layers.2 off`。',
        question: 'UDS 要設定哪幾層檢查？',
        layerTwoName: '2 靜態分析',
        adding: '正在加入 ESLint：{command}',
        added: '已加入 ESLint，並寫入 {file}',
        failed: '{tool} 沒裝成：{why}',
        tryAgain: '專案檔案裡沒有留下半套設定。要再試一次：uds update --layers',
        badLayer: '--no-layer 只能是 1 到 5 的數字。沒有任何變更。',
        wasTurnedOff: '這個專案關閉了第 2 層。請先打開：uds config set layers.2 on',
        packageStays: '{name}（UDS 加入的開發相依套件；保留，沒有別的地方用到時請自己移除）'
      },

      skillListing: {
        tooLong: '你裝了 {skills} 個技能，說明合計 {characters} 個字元，和 Claude Code 自己的技能放不下，說明的結尾可能被剪掉。',
        whatToDo: [
          '模型挑技能時看到的線索會變少；你自己輸入 /名稱 仍然可以執行。',
          '要騰出空間：刪掉用不到的技能資料夾，或在 .claude/settings.json 加上 "skillListingBudgetFraction": 0.02（每個工作階段會多用一些上下文）。',
          '這是以 100 萬 token 的上下文估算；只有 20 萬時，可能只剩名稱，要設到 0.05。在 Claude Code 執行 `/doctor` 可看實際數字。'
        ],
        smallWindow: '只有你用的模型上下文是 20 萬 token 時才適用：{skills} 個技能的說明放不下，會被剪短或只剩名稱。100 萬 token 放得下，不用處理。',
        smallWindowWhatToDo: '要完整列出：在 .claude/settings.json 加上 "skillListingBudgetFraction": 0.05（每個工作階段會多用一些上下文），或刪掉用不到的技能資料夾。'
      },

      ruleEnforcement: {
        question: '提交時，CLAUDE.md、AGENTS.md 等 AI 規則檔新增的規則沒寫「怎麼強制」，要不要擋下？',
        badValue: 'ruleEnforcement 只能是 on 或 off。沒有任何變更。',
        turnedOn: 'AI 規則檔新增的規則沒寫怎麼強制，之後提交會被擋下。要關閉：uds config set ruleEnforcement off',
        turnedOff: '不再檢查 AI 規則檔新增的規則。',
        found: '有 {count} 條新規則沒寫清楚怎麼強制。這次提交會被擋下。',
        clean: 'AI 規則檔裡新增的規則都寫了怎麼強制',
        stale: '有 {count} 條舊規則該再看一次。僅警告，不會擋下任何東西。',
        notChecked: '沒檢查成（{why}）',
        noCommitYet: '還沒有更早的提交可以比對',
        fixFirstCommit: '不用處理：從第二次提交開始檢查',
        fixSettings: '修好 .uds/config.json，再執行 `uds check`',
        fixStale: '再看一次這條規則：刪掉、寫明哪支程式在查，或改成新的複查日',
        fix: [
          '先想這條能不能刪掉；不能刪，能不能用程式擋；做不到才寫成文字。加上其中一種：',
          '強制方式：程式（檔案路徑）',
          '強制方式：做不到（理由；複查日 YYYY-MM-DD）',
          '不是規則？在那一項加上 <!-- not-a-rule -->'
        ],
        why: {
          missing: '沒寫怎麼強制',
          noPath: '沒寫是哪個程式檔',
          outside: '{path} 不是專案裡的路徑',
          noFile: '{path} 不存在',
          noReason: '沒寫為什麼不能用程式查',
          noDate: '沒寫複查日（YYYY-MM-DD）',
          due: '複查日 {date} 已經過了',
          unreadable: '強制方式要寫「程式（…）」或「做不到（…）」'
        }
      },

      commentRule: {
        badValue: 'commentRule 只能是 on 或 off。沒有任何變更。',
        turnedOn: '`uds check` 之後會對新增的註解提出警告，不會擋下提交。要關閉：uds config set commentRule off',
        turnedOff: '`uds check` 不再對新增的註解提出警告。',
        found: '這次改動新增了 {count} 則註解。僅警告，不會擋下任何東西。',
        inFile: '新增 {count} 則註解',
        clean: 'JavaScript、TypeScript、Python 檔案沒有新增註解',
        notChecked: '沒檢查成（{why}）',
        fix: '改名或拆開程式，讓程式自己說明；只有程式看不出的原因才留註解'
      },

      layerTwo: {
        notSet: '尚未設定',
        badValue: '{key} 只能是 on 或 off。沒有任何變更。',
        turnedOff: '第 {layer} 層已關閉。UDS 不會為它執行任何東西，更新也不會把它打開。要打開：uds config set {key} on',
        turnedOn: '第 2 層已打開：`uds check`（每次提交前也會跑）會執行這個專案的 ESLint 與 Ruff，對新問題提出警告，不會擋下提交。要關閉：uds config set layers.2 off',
        nothingToRun: '第 {layer} 層不再是關閉，但 UDS 還沒有這一層的檢查，所以不會執行任何東西。',
        notChecked: '沒檢查成：{tool}（{why}）',
        eslintNotInstalled: '這裡有 ESLint 的設定，但沒有安裝 ESLint',
        ruffNotInstalled: '這裡有 Ruff 的設定，但在 .venv、venv 與 PATH 都找不到 Ruff',
        noTool: '這個專案找不到 ESLint 或 Ruff 的設定',
        fixNoTool: '設定 ESLint 或 Ruff，或關閉這項檢查：uds config set layers.2 off',
        fixTool: '先讓 {tool} 自己能執行，再執行 `uds check`',
        fixBaseline: '從 git 還原這個檔，或刪掉後執行 `uds check` 重新記錄',
        noRecord: '還沒記下原本就有的問題，分不出哪些是新的',
        fixNoRecord: '執行一次 `uds check`，並提交 .uds/layer-2-baseline.json',
        recorded: '{tool}：原有的 {count} 個問題已記在 {file}，請提交這個檔。之後只列新問題。',
        shrunk: '{tool}：{count} 個舊問題已經不在，已從紀錄移除（{file}）。',
        clean: '{tool}：沒有新問題（另有 {old} 個舊問題）',
        nothingStaged: '{tool}：沒有量測（暫存區沒有它會看的檔案）',
        found: '{tool} 發現 {count} 個新問題。僅警告，不會擋下任何東西。',
        older: '另有 {count} 個舊問題，沒有列出。',
        fixOther: '修正根本原因，不要為了過關而關掉規則',
        fixes: {
          'syntax-error': '修正這裡的語法；檔案解析成功之前，其他問題都查不到',
          'no-undef': '匯入或宣告這個名稱，或更正拼字',
          'no-unused-vars': '用到它或移除它；如果本來該用到，漏用才是真正的錯',
          'no-unreachable': '移除 return 或 throw 之後的程式，或移到該執行的位置',
          'no-dupe-keys': '只留一個鍵；重複時後面的會默默蓋掉前面的',
          'no-dupe-else-if': '這個分支永遠不會執行；更正條件或移除',
          'no-constant-condition': '這個條件永遠不變；換成原本要寫的條件，或移除分支',
          'no-empty': '處理這個情況，或用註解說明為什麼不用處理',
          'no-fallthrough': '加上 break 或 return；刻意往下執行時加註解 "falls through"',
          'no-self-assign': '其中一邊的名稱寫錯了；更正或移除這一行',
          'no-cond-assign': '要比較就用 ===；真的要指定值，就移到條件之前',
          'no-const-assign': '改用新的變數，或用 let 宣告',
          'no-redeclare': '替其中一個改名，或直接用第一個',
          'use-isnan': '改用 Number.isNaN(value)；沒有任何值等於 NaN',
          'valid-typeof': '更正型別名稱；typeof 不會回傳這個值',
          'no-unsafe-finally': '把 return 或 throw 移出 finally；放在那裡會蓋掉真正的錯誤',
          F401: '移除這個匯入，或用到它',
          F811: '替其中一個改名或移除；後面的會取代前面的',
          F821: '匯入或定義這個名稱，或更正拼字',
          F841: '用到這個值，或不要存它',
          E711: '改用 "is None" 或 "is not None"',
          E712: '直接用這個值當條件',
          E722: '寫明預期的例外；空的 except 連 Ctrl-C 都會攔下',
          F541: '移除 f，或補上原本要放的值',
          F632: '和常值比較要用 ==',
          E741: '換一個不會被看成 1 或 0 的名稱'
        }
      },

      layers: {
        title: '七層檢查盤點（只讀檔案，沒有執行專案的任何工具）',
        names: ['程式碼形狀', '靜態分析', '測試', '形式化證明', '執行期', '回饋迴路', '規則與技能'],
        states: { running: '有', idle: '裝了但沒在跑', missing: '沒找到', 'cannot-tell': '量不到', found: '找到', cancelled: '使用者取消' },
        turnOn: '要讓 `uds check` 在每次提交前執行它們、只列新問題：uds config set layers.2 on',
        optional: '沒找到（選用，不算缺）',
        runBy: '由 {where} 執行',
        reasons: {
          unread: 'UDS 讀不到這裡會跑什麼：{what}（{where}）',
          'only-if-installed': '{what} 只在裝了它的電腦上才會跑（{where}）',
          language: 'UDS 只認得 Node 與 Python 專案的工具；這個專案是 {what}',
          runtime: '功能旗標、重播與回滾從檔案看不出來'
        },
        notLookedAt: '沒有看：{what}（UDS 只認得 Node 與 Python 專案的工具）。',
        andMore: '... 另外還有 {count} 個'
      },

      loosenedChecks: {
        head: '[loosened-checks] 這次變更放寬了 {count} 處檢查；其中 {open} 處沒有作者以外的人核准。',
        headLocal: '[loosened-checks] 這個提交放寬了 {count} 處檢查。僅為提醒，不會擋下提交。',
        headSettings: '[loosened-checks] 這次變更有 {count} 處語法、格式或型別檢查的設定改了，看不出是放寬還是收緊；其中 {open} 處沒有作者以外的人核准。',
        headSettingsLocal: '[loosened-checks] 這個提交有 {count} 處語法、格式或型別檢查的設定改了，看不出是放寬還是收緊。僅為提醒，不會擋下提交。',
        none: '[loosened-checks] 和 {base} 比較，{count} 個變更的檔案裡沒有檢查被放寬。',
        noBase: '⚠ [loosened-checks] 沒有比對：這份 clone 裡沒有基底提交 {base}。請抓完整歷史（GitHub Actions：actions/checkout 設 "fetch-depth: 0"）。',
        couldNotLook: '⚠ [loosened-checks] 沒有比對：{error}',
        notGitHub: '目前只讀得到 GitHub PR 的核准',
        badRequests: '⚠ [loosened-checks] 無法讀取 {file}（{error}）；裡面的申請都不算數。',
        notLooked: '⚠ [loosened-checks] 有 {count} 個變更的測試檔沒有看（其他語言、測試資料，或 UDS 讀不懂的檔案）：',
        andMore: '... 另外還有 {count} 個',
        before: '改前',
        after: '改後',
        nothing: '（無）',
        kinds: {
          'test-file-deleted': '測試檔被刪除',
          'test-deleted': '測試被刪除',
          'test-skipped': '測試不再照原本的方式執行',
          'test-only': '只跑這一支，其他的都略過',
          'expectation-changed': '期望值被改',
          'assertion-deleted': '斷言被刪除',
          'snapshot-changed': '快照被改',
          'threshold-lowered': '門檻被調低',
          'config-changed': '測試設定被改',
          'command-changed': '執行檢查的指令被改',
          'rule-turned-down': '規則被放寬',
          'ignored-more': '更多檔案不受檢查',
          'type-check-off': '型別檢查被關掉',
          'settings-changed': '設定改了'
        },
        statusNoRequest: '→ 未核准：沒有申請紀錄',
        statusLocal: '→ 已有申請紀錄；核准要在 PR 上讀',
        statusUnknown: '→ 無法確認是否核准：{error}',
        statusApproved: '→ 已由 {by} 核准',
        why_none: '→ 未核准：有申請紀錄，還沒有核准的審查',
        why_author: '→ 未核准：核准的人是這次變更的作者',
        why_stale: '→ 未核准：審查核准的是較早的提交，要重新核准',
        why_standing: '→ 未核准：核准的人不是專案成員或協作者',
        why_bot: '→ 未核准：核准的是機器人',
        howToRequest: '是檢查本身寫錯嗎？把下面這段加進 {file}，在 "spec" 填依據的需求。不是的話，把檢查改回來。',
        whoApproves: '只有 PR 上由作者以外的人送出的審查核准才算數。寫在檔案裡的「已核准」不算。',
        makeBlock: '要讓它改為不通過：在 {file} 設定 "loosenedChecks": { "mode": "block" }。'
      },

      skills: {
        title: '通用開發標準 - 已安裝的 Skills',
        noSkillsInstalled: '未安裝任何通用開發標準 Skills。',
        legacyMarketplaceWarning: '⚠ 偵測到舊版 marketplace。',
        legacyMarketplaceHint: '建議升級到 Plugin Marketplace 以獲得自動更新。',
        totalUniqueSkills: '唯一 Skills 總數',
        // Issue #344：每個安裝區塊的標籤。
        levelUser: '使用者層級',
        levelProject: '專案層級',
        pluginMarketplace: 'Plugin Marketplace',
        pluginMarketplaceLegacy: 'Plugin Marketplace（舊版）',
        agentAtLevel: '{agent}（{level}）',
        levelNames: { project: '專案層級', user: '使用者層級' },
        pathLabel: '路徑',
        skillsHeading: 'Skills（{count} 個）：',
        unknownVersion: '未知',
        optionalNotInstalled: '選用，需要時才安裝：{names}。要加一個請執行：uds update --add-skill <name>',
        skillFilesTracked: '`uds check` 追蹤這些技能的 {files} 個技能檔案（它計的是所有工具的檔案數，不是技能數）。',
        // XSPEC-462 R1：兩種裝法並列，各自寫明限制。
        installPaths: {
          title: '安裝 UDS 技能的兩種方式',
          projectTitle: '裝進專案（主要路徑）',
          projectCommands: [
            'uds init --skills-location project   （新專案）',
            'uds update --apply --skills          （已設定過的專案）'
          ],
          projectPoints: [
            '支援多種 AI 工具：Claude Code、OpenCode、Cursor、Codex、Copilot、Windsurf 等。',
            '有繁體中文與簡體中文的技能文字（缺的會警告並退回英文）。',
            '跟著你裝的 UDS 版本走，包含測試版。',
            '由你自己更新：升級 UDS 後再跑一次同一個指令。'
          ],
          pluginTitle: 'Claude Code 外掛市集（替代方式，有限制）',
          pluginPoints: [
            '只支援 Claude Code。',
            '只有英文技能文字：外掛設定沒有語系選擇。',
            '只跟正式版：UDS 的測試版不會有測試版技能。',
            '專案內不放檔案，所以 `uds check` 無法逐檔比對。'
          ],
          bothNote: '兩種都裝，Claude Code 會把每個技能列出兩次（例如 /commit 與 /universal-dev-standards:commit）。請擇一；`uds check` 發現兩者並存時會警告。'
        }
      },

      // check command
      check: {
        errorExitGate: {
          missing: '  ⚠ [error-exit] 沒有錯誤訊息單一出口檢查（scripts/check-error-exit.mjs）。',
          why1: '    這道閘門防的是「每個呼叫端各自把錯誤回應拼成給人看的字串」——',
          why2: '    第一處是實作，第二處開始就會各寫各的，而畫面上只剩一句 Bad Request。',
          howTo: '    要裝的話：`uds update` 會顯示內容並徵求同意後寫入。',
        },
        title: '通用開發標準 - 檢查',
        // 原本沒有訊息鍵、每種語言都印英文的段落標題（dev-platform #302）
        agentsMdSyncCheck: 'AGENTS.md 標準同步',
        skillsIntegrityCheck: 'Skills 檔案完整性',
        integrationBlocksCheck: '整合檔 UDS 區塊完整性',
        totalStandards: '共 {count} 份標準',
        // Basic status
        standardsInitialized: '✓ 標準已初始化',
        adoptionStatus: '採用狀態：',
        installed: '已安裝',
        // Update info
        updateTarget: '更新目標版本（`uds update` 會裝的版本；由這個 uds 內附）：{target}',
        updateAvailable: '⚠ 你安裝的標準落後更新目標版本：{current} → {latest}',
        runUpdate: '執行 `uds update`，把標準、Skills 與 Commands 更新到 {target}',
        // File integrity
        fileIntegrity: '檔案完整性：',
        hashNotAvailable: 'ℹ 無法取得 hash 資訊（舊版 manifest）。',
        checkingExistence: '僅檢查檔案是否存在...',
        unchanged: '未變更',
        modified: '已修改',
        missing: '遺失',
        retired: 'UDS 已不再出貨',
        retiredHeader: '有 {count} 個被追蹤的檔案不見了，原因是 UDS 已不再出貨。那是遷移完成的樣子，不是故障：',
        retiredHint: '執行 `uds update` 清掉它們在 manifest 的紀錄。`--restore` 救不回來——上游已經沒有來源。',
        existsNoHash: '存在，無 hash',
        summary: '摘要：{unchanged} 未變更，{modified} 已修改，{missing} 遺失',
        // Actions available
        actionsAvailable: '可用操作：',
        restoreOption: '• 執行 `uds check --restore` 還原所有已修改/遺失的檔案',
        diffOption: '• 執行 `uds check --diff` 檢視變更',
        interactiveOption: '• 執行 `uds check` 逐一處理檔案（預設為互動模式）',
        // Interactive mode
        interactiveMode: '互動模式：',
        filesNeedAttention: '{count} 個檔案需要注意。',
        modifiedLabel: '已修改',
        missingLabel: '遺失',
        actionPrompt: '你想要做什麼？',
        actionView: 'view    - 檢視目前版本與原始版本的差異',
        actionRestore: 'restore - 還原為原始版本',
        actionKeep: 'keep    - 保留目前版本（更新 manifest 中的 hash）',
        actionSkip: 'skip    - 暫時跳過此檔案',
        actionRestoreMissing: 'restore - 下載並還原檔案',
        actionRemove: 'remove  - 從 manifest 移除（不再追蹤）',
        followUpPrompt: '你現在想要做什麼？',
        keepingCurrent: '✓ 保留目前版本。Hash 已更新。',
        removedFromManifest: '✓ 已從 manifest 移除。',
        skipped: '已跳過。',
        manifestUpdated: '✓ Manifest 已更新。',
        // Restore
        restoringFiles: '正在還原檔案...',
        restoredCount: '✓ 已還原 {count} 個檔案',
        restoreFailedCount: '✗ 無法還原 {count} 個檔案',
        manifestUpdatedShort: 'Manifest 已更新。',
        // File restore messages
        restored: '已還原',
        restoreLeftAlone: '維持原樣（--no-agents-md）',
        couldNotDetermineSource: '無法判斷來源',
        // Diff display
        couldNotReadFile: '無法讀取目前檔案。',
        couldNotDetermineSource2: '無法判斷原始來源路徑。',
        // XSPEC-453 R1：原稿取自所裝套件內的檔，不下載。
        diffBaseline: '比對基準：已安裝的 UDS 套件內的原始檔（版本 {version}），不連網。要看 UDS 之後改了什麼，請執行 `uds update --plan`。',
        diffBaselineVersionDiffers: '注意：這些標準是從 UDS {installed} 安裝的，但目前安裝的套件是 {version}。兩版之間 UDS 自己改過的檔，即使你沒動，也會在下方列成差異；`uds update --plan` 可列出這些。',
        diffNone: '沒有被修改的檔案，因此沒有差異可顯示。',
        noOriginalInPackage: '此版本的套件沒有 {file} 的原稿（預期是 UDS {version} 內的 {source}），因此無法比對。未下載任何東西；請重新安裝或升級 universal-dev-standards。',
        couldNotReadOriginal: '無法讀取 {file} 的套件內原稿。',
        diffOriginal: '--- 原始',
        diffCurrent: '+++ 目前',
        diffTruncated: '...（差異已截斷，僅顯示前 20 個變更）',
        diffFor: '差異：{file}',
        // Migration
        migratingToHash: '正在遷移到 hash 基礎完整性檢查...',
        migratedCount: '✓ 已遷移 {count} 個檔案到 hash 基礎追蹤',
        manifestUpgraded: 'Manifest 版本已升級到 3.1.0',
        // Tip for migration
        tip: '提示：',
        migrateTip: '執行 `uds check --migrate` 啟用 hash 基礎完整性檢查。',
        migrateTip2: '這將為所有現有檔案計算 hash。',
        // Skills status
        skillsStatus: 'Skills 狀態：',
        skillsViaMarketplace: '✓ Skills 已透過 Plugin Marketplace 安裝',
        skillsManaged: '由 Claude Code 外掛系統管理',
        skillsNotFileBased: '注意：Marketplace skills 不是基於檔案的',
        lastUpdated: '最後更新',
        skillsInstalled: '✓ Skills 已安裝',
        skillsGlobal: '全域',
        skillsProject: '專案',
        compatible: '相容',
        openCodeNote: '注意：OpenCode 自動偵測 .claude/skills/',
        skillsMarkedNotFound: '⚠ Skills 標記為已安裝但找不到',
        skillsNotInstalled: 'Skills 未安裝（僅使用參考文件）',
        // Coverage
        coverageSummary: '覆蓋率摘要：',
        levelRequires: '等級 {level} 需要 {count} 項標準：',
        withSkills: '{count} 項有 Skills（互動式 AI 輔助）',
        referenceDocs: '{count} 項參考文件',
        yourCoverage: '你的覆蓋率：',
        viaSkills: '{count} 項透過 Skills',
        viaDocs: '{count} 項透過複製的文件',
        // AI tool integration
        aiToolIntegration: 'AI 工具整合狀態：',
        fileNotFound: '找不到檔案',
        couldNotRead: '無法讀取檔案',
        standardsIndexPresent: '標準索引存在',
        standardsIndexCount: '索引宣告 {count} 條標準（與 manifest 一致）',
        standardsIndexCountMismatch: '索引宣告 {declared} 條標準，manifest 實際有 {actual} 條',
        agentsMdUnresolvedEntries: 'manifest 有 {count} 個條目無法對應到已安裝的標準，上面的數字沒有算入：{list}',
        agentsMdUnresolvedFix: '它們是上游已移除或拼錯的標準。`uds update` 不會清掉它們：請自 .standards/manifest.json 的 "standards" 清單刪除。',
        agentsMdRetiredEntries: 'manifest 仍列著 {count} 個已退役的標準，上面的數字沒有算入：{list}',
        agentsMdRetiredFix: 'UDS 已不再提供它們。執行 `uds update --apply` 會把它們從 manifest 移除，並刪除遺留的檔案。',
        allSkillsIntact: '所有 Skills 檔案完整',
        allCommandsIntact: '所有指令檔案完整',
        allBlocksIntact: '所有 UDS 區塊完整',
        filesCount: '{count} 個檔案',
        linesCount: '{count} 行',
        skillsIntegritySummary: '{unchanged} 未變更，{modified} 已修改，{missing} 遺失',
        commandsIntegritySummary: '{unchanged} 未變更，{modified} 已修改，{missing} 遺失',
        blocksIntegritySummary: '{unchanged} 完整，{modified} 已修改，{missing} 遺失',
        canUseFallback: '可使用備用路徑',
        commandsInstalled: '已安裝',
        commandsIntegrityCheck: '指令檔案完整性',
        exceedsLineLimit: '超過 150 行上限',
        missingInAgentsMd: '缺少',
        noAiToolsConfigured: '未設定任何 AI 工具',
        notInstalled: '未安裝',
        path: '路徑',
        runUpdateIntegrations: '執行 "uds check --restore" 或 "uds update --integrations-only" 以還原 UDS 內容',
        runUpdateToRestore: '執行 "uds update" 以還原',
        standardsOutOfSync: '標準未同步',
        standardsSynced: '標準已同步',
        standardsNothingToCompare: '未量測：這個專案沒有可比對的 .ai.yaml 標準',
        standardsSyncedSkipped: '標準已同步，另有 manifest 條目未計入',
        trackedCommandInstallations: '已記錄的指令安裝',
        trackedInstallations: '已記錄的安裝',
        udsBlockModified: 'UDS 區塊已被修改',
        udsMarkersRemoved: 'UDS 標記已被移除',
        userContentPreserved: 'UDS 區塊以外的使用者自訂內容會被保留',
        manifestMayBeCorrupted: '.standards/manifest.json 可能已損毀。',
        fullCoverageMissing: '[XSPEC-178] 找不到 full-coverage-testing.ai.yaml。',
        fullCoverageMissingFix: '執行 `uds update` 以安裝完整覆蓋測試標準。',
        stubMarkersFound: '[STUB] src/ 中有 {count} 個 STUB 標記。',
        stubMarkersFix: '必須在 UAT／正式環境部署前移除（XSPEC-178）。',
        gateNothingFound: '沒有發現問題',
        gateNothingFoundStaged: '已暫存的檔案中沒有發現問題',
        gateNotMeasured: '未量測（沒有這項掃描要看的檔案）',
        gateNotMeasuredStaged: '未量測（已暫存的檔案中沒有這項掃描要看的檔案）',
        gateBlocked: '已擋下：{rel} 發現 {count} 項問題（"block" 模式）。',
        gateWarned: '{rel} 發現 {count} 項問題——僅警告，不會擋下這次提交。',
        gateSeeAll: '……（執行 `node {rel}` 看全部）',
        gateCouldNotJudgeBlocked: '已擋下：{rel} 無法判斷（"block" 模式視為失敗）：{why}',
        gateCouldNotJudge: '{rel} 無法判斷——這不代表通過：{why}',
        gateNotInstalled: '尚未安裝 {list}（full-coverage-testing 標準要求有它們）。`uds update` 會提供安裝。',
        gateLineNoTestFiles: '找不到測試檔——沒有量到任何東西',
        gateLineUnparsed: '{count} 個測試呼叫無法解析（括號不成對），未被判斷',
        gateLineNotScanned: '未掃描 — {rest}',
        gateLineExempted: '{count} 個測試因帶理由的 ANTI_FAKE_EXEMPT 註解而豁免（未判斷）：',
        gateLineNoEmptyRule: '空函式掃描沒有這些語言的規則：{list}（標記與「未實作」內容仍已搜尋）',
        standardsReferenced: '{count}/{total} 項標準已參考',
        missingStandardsList: '缺少：{list}',
        usingMinimalMode: '使用最小模式（無標準索引）',
        coreRulesEmbedded: '核心規則已嵌入',
        noAiToolFiles: '未設定 AI 工具整合檔案。',
        toFixIntegration: '修復整合問題：',
        runUpdateToSync: '• 執行 `uds update` 同步所有整合檔案',
        runConfigureTools: '• 執行 `uds config --type ai_tools` 管理 AI 工具',
        // Reference sync
        refSyncStatus: '參考同步狀態：',
        noRefsFound: '找不到標準參考',
        refsNotInManifest: '未在 manifest 中的參考：',
        standardsNotReferenced: '本檔案中沒有「Reference:」或「參考:」行提及的標準（選用）：',
        refsInSync: '{path}：參考已同步（{count} 個參考）',
        noIntegrationRefs: '找不到有標準參考的整合檔案。',
        runSyncRefs: '執行 `uds update --sync-refs` 修復參考問題。',
        runIntegrationsOnly: '執行 `uds update --integrations-only` 重新產生整合檔案。',
        danglingRefs: '引用了磁碟上不存在的檔案：',
        brokenMentions: '提到了本專案裡不存在的路徑：',
        brokenMentionsFix: '這些通常在 UDS 區塊之外，是舊版安裝留下的。UDS 不會改寫不是它寫的文字——請手動更正或刪掉那一行。',
        danglingRefsFix: '執行 `uds update --integrations-only` 重新產生。',
        commandsUntracked: '{count} 個已安裝的斜線命令沒有任何雜湊涵蓋——這些檔案的完整性沒有被檢查',
        commandsUntrackedFix: '執行 `uds update --commands` 重新記錄。',
        // CLI update
        checkingCliUpdates: '正在檢查 CLI 更新...',
        couldNotCheckUpdates: 'ℹ 無法檢查 CLI 更新（離線模式）',
        cliUpdateAvailable: 'CLI 有可用更新：',
        newCliAvailable: 'ℹ 有新版 CLI：{latest}（這個 uds 是 {current}）。與上面的標準版本是兩件事；升級 CLI 會讓更新目標版本跟著改變。',
        currentCli: '目前 CLI',
        latestOnNpm: 'npm 最新版本',
        latestStable: '最新穩定版',
        runNpmUpdate: '執行：npm update -g universal-dev-standards（或 yarn global upgrade / pnpm update -g）',
        // Final status
        projectCompliant: '✓ 標準檔案完整。UDS 不檢查 AI 是否讀過或照做',
        projectCompliantCommitMsgLeftAlone: '✓ 標準檔案完整，但這份 clone 的提交訊息不由 UDS 檢查（見上方 [commit-msg]）。UDS 也不檢查 AI 是否讀過或照做',
        issuesDetected: '⚠ 偵測到一些問題。請檢視上方詳情。',
        skillsIntegrityFix: '  上方列出的技能檔遺失或被改過：執行 `uds update --apply --skills` 重新安裝。',
        // XSPEC-462 R2：專案層與 UDS 外掛都裝了。純資訊。
        skillsTwiceTitle: '⚠ UDS 技能裝了兩次：本專案（.claude/skills/）有 {count} 個，外掛 {plugin} 也已安裝。',
        skillsTwiceNames: 'Claude Code 執行外掛技能是 /<外掛名>:<技能名>，執行專案技能是 /<技能名>，所以每個技能會出現兩次（例如 /commit 與 /universal-dev-standards:commit）。',
        skillsTwiceContext: '每個技能的名稱與描述每回合都會放進脈絡，重複裝等於重複占用。',
        skillsTwiceChoose: '二擇一：',
        skillsTwiceKeepProject: '留專案這份：在 Claude Code 執行 /plugin uninstall {plugin}',
        skillsTwiceKeepPlugin: '留外掛：刪掉 .claude/skills/ 底下的 UDS 技能資料夾（`uds uninstall --skills-only` 會移除本專案所有工具的技能與命令）。',
        // XSPEC-465 R1：個人層技能與專案裡裝的 UDS 技能同名。純資訊。
        skillNameCollisionTitle: '⚠ 本專案裝的 UDS 技能有 {count} 個與個人技能同名，Claude Code 會執行你的個人技能，而且不會報任何錯：',
        skillNameCollisionItem: '{command}：你的 {personal} 蓋掉了 UDS 技能 {uds}',
        skillNameCollisionEffect: '個人層的優先序高於專案層，所以這個名稱下 UDS 技能永遠不會被執行。',
        skillNameCollisionChoose: '二擇一：',
        skillNameCollisionRename: '兩個都留：把你的個人技能改名（資料夾名稱，以及 SKILL.md 裡的 `name:`）。',
        skillNameCollisionDrop: '只留你的：刪掉 .claude/skills/ 底下那個 UDS 技能資料夾（`uds uninstall --skills-only` 會移除本專案所有工具的技能與命令）。',
        skillNameCollisionLimits: '這項檢查看不到組織以企業層下發的技能（優先序高於個人層），也看不到這次執行之後才新增的個人技能。沒有警告不等於沒有撞名；`uds check` 每次都會重查。',
        commandsIntegrityFix: '  上方列出的斜線命令檔遺失或被改過：執行 `uds update --apply --commands` 重新安裝。',
        commandsStaleRecordsIgnored: '  已忽略 {count} 筆命令紀錄：它們描述的是 UDS 不出貨的命令。',
        commandsElsewhereIgnored: '  已忽略 {count} 筆命令紀錄：這些命令裝在使用者層級（所有專案共用），本專案的檢查不為它們背書。',
        skillsStaleRecordsIgnored: '  已忽略 {count} 筆技能紀錄：它們描述的不是 UDS 安裝的檔案（例如你自己的技能，或舊版 UDS 誤拷入、後來已移除的資料夾）。',
        // Installation prompts
        offerSkillsInstallation: 'Skills 安裝',
        offerCommandsInstallation: '斜線命令安裝',
        selectSkillsToInstall: '選擇要安裝 Skills 的 AI 工具：',
        selectCommandsToInstall: '選擇要安裝斜線命令的 AI 工具：',
        skipInstallation: '跳過',
        skillsInstalledSuccess: '已為 {count} 個 AI 工具安裝 Skills',
        commandsInstalledSuccess: '已為 {count} 個 AI 工具安裝斜線命令',
        // Read-only hint
        missingSkillsHint: '提示：執行 `uds update` 安裝缺少的 Skills/斜線命令',
        // 提交前檢查是否真的會被 git 執行（uds init 寫了檢查檔，卻沒確認 git 會跑它——這裡只回報，不寫入）
        hookNotWiredTitle: '⚠ [pre-commit] {file} 已安裝，但 git 實際不會執行它。',
        hookNotWiredOverride: '  git core.hooksPath 已設定為「{path}」——UDS 不會覆蓋它。請確認該路徑下的檔案也會執行 `universal-dev-standards check`（要用已安裝的 CLI——不要用短名稱 uds，它在 npm registry 上是不相干的套件），或自行改用：git config --local core.hooksPath .husky',
        hookNotWiredUnwired: '  git core.hooksPath 未設定，而 {file} 也不在 git 預設會讀取的路徑上。',
        hookNotWiredFix: '  修復方式（僅對此 clone 生效，不會進版控，其他人 clone 後要自己再跑一次）：git config --local core.hooksPath .husky',
        hookNotWiredFixNative: '  修復方式：把 core.hooksPath 改回預設（git config --local --unset core.hooksPath），或改在「{path}」底下也加上 `uds check`。',
        // 順序不可顛倒：先設 hooksPath 再刪那一行，會讓 git 直接執行 {file} 並卡在
        // `_/husky.sh` 那一行（2026-09-26 已在真實採用者的舊範本上實測到）。
        // `uds init` 對已初始化的專案會直接拒絕執行，修不了這個，所以這裡要給
        // 一次就講完整、不需要再跑任何指令的修法。
        hookNotWiredFixLegacy: '  修復方式，順序不可顛倒——這個檔案還留著 `_/husky.sh`（husky v8 舊語法），它 source 的目錄只有在 husky 自己的 bootstrap 跑過後才存在：(1) 先刪掉 {file} 裡的這一行：`. "$(dirname -- "$0")/_/husky.sh"`；(2) 再執行：git config --local core.hooksPath .husky（僅對此 clone 生效，不會進版控，其他人要自己再做一次）。只做 (2) 不做 (1) 會讓每一次提交都失敗，印出找不到 `_/husky.sh` 的錯誤（macOS 為「No such file or directory」、Linux 為「.: cannot open」）。',
        hookNotWiredLegacyV8Fix: '  另外：{file} 還留著 `_/husky.sh`（husky v8 舊語法）——這一行也要刪掉，不然上面的修復方式會讓每一次提交都失敗，印出找不到 `_/husky.sh` 的錯誤（macOS 為「No such file or directory」、Linux 為「.: cannot open」）。',
        // 缺少 shebang：與 wiring 無關——POSIX git 在 ENOEXEC（hook 沒有 shebang）
        // 時會退回用 /bin/sh 執行，git for Windows 沒有這個後備機制，每次提交
        // 都會失敗，訊息是「cannot spawn {file}: No such file or directory」。
        // 2026-09-27 於 CI（windows-latest）實測。
        hookMissingShebangTitle: '⚠ [pre-commit] {file} 沒有 shebang 行——在 Windows 上 git 無法執行它。',
        hookMissingShebangFix: '  修復方式：在 {file} 的第一行加上 shebang `#!/bin/sh`（由 husky 管理的 hook，下次 `uds init` 動到它時會自動處理），或重新執行 `uds init`。',
        hookBareUdsTitle: '⚠ [pre-commit] {file} 會請 npm 執行裸名稱 uds，而它在 npm registry 上是不相干的套件（不是本專案）。',
        hookBareUdsFix: '  修復方式：執行 `uds update`——它會把 UDS 自己寫入的那一行換成只執行已安裝 UDS CLI 的寫法。你自己寫或改過的那一行不會被動，請自行改成 `universal-dev-standards check`。',
        // Summary mode (--summary)
        summary_mode: {
          title: 'UDS 狀態摘要',
          notInitialized: '尚未初始化',
          manifestError: 'Manifest 錯誤',
          version: '版本',
          level: '等級',
          files: '檔案',
          skills: 'Skills',
          commands: '斜線命令'
        }
      },

      // audit command (commands/audit.js)
      audit: {
        title: 'UDS 審計報告',
        healthTitle: '健康檢查',
        patternsTitle: '偵測到的模式',
        frictionsTitle: '摩擦點',
        notInitialized: '此專案尚未初始化 UDS',
        suggestInit: '執行 `uds init` 安裝標準',
        allHealthy: '所有檔案完整',
        submitPrompt: '選擇要提交的發現：',
        userCommentsPrompt: '補充說明（選填）：',
        reportTitle: 'UDS 審計回饋',
        dryRunNotice: '預覽模式 — 未建立 issue',
        offlineNoSubmit: '離線模式：不提交回報。',
        offlineDryRunHint: '  要預覽內容請加 --dry-run；要提交請拿掉 --offline 再執行。',
        ghNotFound: '未找到 gh CLI，使用瀏覽器連結',
        copiedToClipboard: '完整報告已複製至剪貼簿',
        urlTruncated: '報告過長無法放入 URL，已使用摘要。完整報告已複製至剪貼簿。',
        quietSummary: '健康：{health} | 模式：{patterns} | 摩擦：{frictions}',
        noFindings: '未發現問題。您的 UDS 安裝正常！',
        // Issue #344：回報流程（`uds audit --report`）與它送出的報告內文。
        confirmSend: '要將這份報告以公開 issue 送出到 {repo} 嗎？',
        reviewBeforeSend: '這是即將送出的報告：',
        notSent: '未送出，沒有提交任何東西。',
        titleLine: '標題：{title}',
        labelsLine: '標籤：{labels}',
        noFindingsSelected: '沒有選擇任何發現，略過提交。',
        issueCreated: '已建立 issue：{url}',
        openingBrowser: '正在開啟瀏覽器建立 issue...',
        failedToSubmit: '提交失敗：{error}',
        createManually: '請手動建立 issue：{url}',
        createIssueAt: '建立 issue：{url}',
        submitFeedbackHint: '提交回饋：uds audit --report',
        evidenceLine: '證據：{value}',
        suggestedLine: '建議：{value}',
        findingGroups: { health: '健康', pattern: '模式', friction: '摩擦' },
        frictionTypes: { modified: '已修改', 'not-installed': '未安裝', unused: '未使用', orphaned: '孤立' },
        report: {
          udsVersion: 'UDS 版本',
          nodeVersion: 'Node 版本',
          os: '作業系統',
          healthIssues: '健康問題',
          patternSuggestions: '模式建議',
          evidence: '證據',
          frictionReports: '摩擦回報',
          userComments: '使用者留言',
          detailSeparator: '：',
          titleHealth: '{count} 項健康問題',
          titlePatterns: '{count} 項模式',
          titleFrictions: '{count} 項摩擦',
          titleSeparator: '、',
          titleNone: '沒有問題'
        }
      },

      // init command (commands/init.js)
      init: {
        title: '通用開發標準 - 初始化',
        alreadyInitialized: '⚠ 此專案已初始化標準。',
        useUpdateOrDelete: '使用 `uds update` 更新，或刪除 .standards/ 重新初始化。',
        useUpdateWithHooks: '要為這個專案補裝執行關卡（含 UDS 在你初始化之後才支援的工具），請執行 `uds update --with-hooks`。',
        // Detection
        detectingProject: '正在偵測專案特性...',
        analysisComplete: '專案分析完成',
        userFlowInstalled: '偵測到畫面或使用者流程（{signals}）：安裝 release-readiness-gate',
        userFlowNotInstalled: '沒有偵測到畫面或多步驟使用者流程：不安裝 release-readiness-gate（需要時用 `uds update --apply --add-standard release-readiness-gate` 加入）',
        agentsMdLeftAlone: 'AGENTS.md 維持原樣（--no-agents-md）：UDS 不在裡面寫任何指示，只讀這個檔案的工具不會拿到。',
        languages: '程式語言',
        frameworks: '框架',
        aiTools: 'AI 工具',
        // Skills status
        skillsStatus: 'Skills 狀態：',
        projectLevel: '專案層級',
        userLevel: '使用者層級',
        notInstalled: '未安裝',
        noSkillsDetected: '未偵測到 Skills 安裝',
        skillsVersionUnknown: '未知',
        skillsMarketplaceInstalled: 'Marketplace',
        // No AI tools selected - exit
        noAiToolsSelected: '未選擇任何 AI 工具。',
        noAiToolsExplanation: '  UDS 為 AI 程式開發助手提供開發標準。',
        noAiToolsExplanation2: '  沒有選擇 AI 工具，就沒有需要安裝的內容。',
        // Integration
        integrationConfig: '整合設定：',
        sharedRuleConfig: '所有選取的工具將共用相同的規則設定。',
        // Config summary
        configSummary: '設定摘要：',
        standardsScope: '標準範圍',
        standardsScopeLean: '精簡（Skills 處理其餘）',
        standardsScopeComplete: '完整',
        contentModeLabel: '內容模式',
        contentModeIndex: '標準（推薦）',
        contentModeMinimal: '最小（僅核心）',
        displayLanguageLabel: '顯示語言',
        integrations: '整合配置檔',
        skillsLabel: 'Skills',
        skillsMarketplace: 'Plugin Marketplace（由 Claude Code 管理）',
        skillsFromPluginTitle: '技能：由 Claude Code 外掛提供（這個專案沒有寫入任何技能檔）。',
        installErrorsAffectedAll: '→ 影響 {count} 個檔案：{names}',
        installErrorsAffectedFirst: '→ 影響 {count} 個檔案，前 {shown} 個：{names}',
        skillsSkippedTitle: '技能：不會把任何技能裝進這個專案。',
        skillsFromPluginLines: [
          '在 Claude Code 安裝外掛：/plugin marketplace add AsiaOstrich/universal-dev-standards，再執行 /plugin install universal-dev-standards@asia-ostrich',
          '外掛只支援 Claude Code，只載入英文技能文字，只跟正式版，專案內不放檔案。',
          '想改成把技能裝進這個專案（多種 AI 工具、有中文文字）：uds config --type skills --ai-tool claude-code --skills-location project --yes'
        ],
        skillsInstallTo: '安裝/更新到 {location}',
        skillsUsingExisting: '使用現有（{location}）',
        skillsInstalledToCount: '已安裝到 {count} 個位置',
        commandsLabel: '斜線命令',
        commandsInstalledToCount: '已安裝到 {count} 個位置',
        integrationConfigLabel: '整合設定',
        ruleCategoriesLabel: '規則類別',
        gitWorkflow: 'Git 工作流程',
        releaseMode: '發布模式',
        mergeStrategy: '合併策略',
        outputLanguage: '產出語言',
        testLevels: '測試層級',
        // Prompts
        proceedInstall: '繼續安裝？',
        installCancelled: '安裝已取消。',
        // Spinners
        copyingStandards: '複製標準中...',
        copiedStandards: '已複製 {count} 個標準檔案',
        copyingExtensions: '複製延伸套件中...',
        copiedExtensions: '已複製 {count} 個延伸套件檔案',
        generatingIntegrations: '產生整合檔案中...',
        generatedIntegrations: '已產生 {count} 個整合檔案',
        generatingClaudeMd: '產生 CLAUDE.md 中...',
        generatedClaudeMd: '已產生 CLAUDE.md',
        couldNotGenerateClaudeMd: '無法產生 CLAUDE.md',
        generatingAgentsMd: '產生 AGENTS.md（通用摘要）中...',
        generatedAgentsMd: '已產生 AGENTS.md（通用摘要）',
        couldNotGenerateAgentsMd: '無法產生 AGENTS.md',
        installingSkills: '安裝 Skills 中...',
        skillsPathUnknown: '沒有查證過的 skills 路徑，這個工具沒有安裝任何東西',
        skillsNoUserPath: '沒有使用者層級的 skills 資料夾（只有專案層級）— 沒有為它安裝使用者層級的 skills；要裝進這個專案，請改用 --skills-location project 再執行一次',
        installedSkills: '已安裝 {count} 個 Skills 到 {locations}',
        installedSkillsWithErrors: '已安裝 {count} 個 Skills，有 {errors} 個錯誤',
        // P1-CLI-1：locale fallback 摘要（安裝結束後顯示，列出沒有對應語系變體而退回英文來源的 skill）
        localeFallbackTitle: 'Locale fallback：{count} 個 skill 因為沒有 {locale} 變體而退回英文版本：',
        localeFallbackHint: '完整覆蓋率請參閱 locales/COVERAGE.md。',
        // Success
        initializedSuccess: '✓ 標準初始化成功！',
        filesCopied: '已複製 {count} 個檔案到專案',
        skillsUsingMarketplace: 'Skills：使用 Plugin Marketplace 安裝',
        skillsInstalledTo: '已安裝 {count} 個 Skills 到 {locations}',
        manifestCreated: 'Manifest 已建立於 .standards/manifest.json',
        errorsOccurred: '⚠ 發生 {count} 個錯誤：',
        // Next steps
        nextSteps: '後續步驟：',
        reviewDirectory: '1. 檢視 .standards/ 目錄',
        addToVcs: '2. 將 .standards/ 加入版本控制',
        restartAgent: '3. 重新啟動 {tools} 以載入新 Skills',
        runCheck: '執行 `uds check` 驗證採用狀態'
      },

      // update command
      update: {
        skillsNoUserPath: '沒有使用者層級的 skills 資料夾（只有專案層級），這次更新沒有處理它。要把它的技能裝進這個專案，請執行：uds config --type skills --ai-tool antigravity --skills-location project',
        errorExitOffer: {
          title: '  錯誤訊息單一出口閘門',
          guards: '    防的是：每個呼叫端各自把錯誤回應拼成給人看的字串。',
          drift: '    第一處是實作，第二處開始就會各寫各的，而畫面上只剩一句 Bad Request。',
          willWrite: '    要寫入：scripts/check-error-exit.mjs（純 Node、零相依、{kb}KB）',
          exit2a: '    寫入後它會 exit 2 直到你填好 CONFIG——那是刻意的，',
          exit2b: '    一支在新 repo 裡靜靜回綠的閘門跟一支沒裝的無從分辨。',
          question: '要把這道閘門寫進 scripts/check-error-exit.mjs 嗎？',
          skipped: '  跳過。`uds check` 之後會再提醒，但不會自己寫進去。',
          written: '  ✓ 已寫入 scripts/check-error-exit.mjs',
          next: '    下一步：填好檔頭的 CONFIG，然後把它接進你的 CI 或 pre-commit。',
        },
        title: '通用開發標準 - 更新',
        // CLI update
        cliUpdateAvailable: '⚡ 有新的 CLI 版本可用！',
        bundledVersion: '你的內建版本',
        latestOnNpm: 'npm 最新版本',
        whatToDo: '你想要怎麼做？',
        updateCliFirst: '先更新 CLI（推薦）',
        continueWithCurrent: '繼續使用目前的 CLI',
        cancel: '取消',
        operationCancelled: '操作已取消。',
        updatingCli: '更新 CLI 中...',
        cliUpdated: 'CLI 更新成功！',
        rerunUpdate: '✓ 請再次執行 `uds update` 來更新標準。',
        cliUpdateFailed: 'CLI 更新失敗',
        permissionIssue: '這可能是權限問題。',
        tryManually: '嘗試手動使用 sudo：',
        // Version info
        currentVersion: '目前版本',
        latestVersion: '最新版本',
        upToDate: '✓ 標準已是最新版本。',
        // pre-commit hook 遷移（npm registry 上的裸名稱 uds 不是本專案）
        hookMigrated: '✓ .husky/pre-commit：已把舊版 UDS 寫入的那一行（它會請 npm 解析裸名稱 uds，而那不是本專案）換成只執行已安裝 UDS CLI 的寫法。',
        hookWouldMigrate: '+ .husky/pre-commit：將把舊版 UDS 寫入的那一行（它會請 npm 解析裸名稱 uds，而那不是本專案）換成只執行已安裝 UDS CLI 的寫法。',
        hookLegacyKept: '⚠ .husky/pre-commit 第 {line} 行（「{text}」）會請 npm 解析裸名稱 uds，而它在 npm registry 上是不相干的套件。這一行不是 UDS 寫入的原樣，所以沒有動它。請自行改成 universal-dev-standards check——需要在本專案或 PATH 上已安裝 UDS CLI。',
        hookMigrateFailed: '⚠ 無法改寫 .husky/pre-commit：{error}。請 npm 解析裸名稱 uds 的那一行仍在，請自行改成 universal-dev-standards check。',
        hookNativeMigrated: '✓ .git/hooks/pre-commit：已把舊版 UDS 寫入的掛鉤（{from}）換成現行版本。舊的會把檢查的錯誤丟掉、讓每個 commit 都通過；新的會在 `check --ci` 回報問題時擋下 commit。',
        hookNativeWouldMigrate: '+ .git/hooks/pre-commit：將把舊版 UDS 寫入的掛鉤（{from}）換成現行版本。舊的會把檢查的錯誤丟掉、讓每個 commit 都通過；新的會在 `check --ci` 回報問題時擋下 commit。',
        hookNativeKept: '⚠ .git/hooks/pre-commit 第 {line} 行（「{text}」）會執行 UDS 檢查，但不論查到什麼都讓 commit 通過。這個檔案不是 UDS 寫入的原樣，所以沒有動它。請自行把那一行改成 universal-dev-standards check --ci——需要在本專案或 PATH 上已安裝 UDS CLI。',
        hookHuskyCiMigrated: '✓ .husky/pre-commit：UDS 區塊現在執行 `check --ci`，檢查發現問題時掛鉤會擋下 commit。（較早的 beta 寫入的區塊只跑 `check`，標準檔被改了也回 0。）',
        hookHuskyCiWouldMigrate: '+ .husky/pre-commit：將把 UDS 區塊改成執行 `check --ci`，檢查發現問題時掛鉤會擋下 commit。（較早的 beta 寫入的區塊只跑 `check`，標準檔被改了也回 0。）',
        hookNativePassedMigrated: '✓ .git/hooks/pre-commit：不再於提交警告下方印「Pre-commit checks passed」。',
        hookNativePassedWouldMigrate: '+ .git/hooks/pre-commit：將不再於提交警告下方印「Pre-commit checks passed」。',
        hookNativeFromLegacy: 'UDS 5.x 至 6.13.1：`uds check 2>/dev/null || true`',
        hookNativeFromWithoutCi: 'UDS 6.14.0 的 beta：`check` 沒帶 `--ci`',
        hookNativeFailed: '⚠ 無法改寫 .git/hooks/pre-commit：{error}。它仍會讓每個 commit 通過——請自行把其中的 UDS 檢查那一行換成 universal-dev-standards check --ci。',
        newerVersion: '（你的版本比登錄庫更新：{version}）',
        updateAvailable: '有可用更新：{current} → {latest}',
        // Files
        filesToUpdate: '要更新的檔案：',
        // Confirmation
        confirmUpdate: '確定要更新嗎？這將覆寫現有檔案。',
        updateCancelled: '更新已取消。',
        // Spinners
        updatingStandards: '更新標準中...',
        updatedStandards: '已更新 {count} 個標準檔案',
        syncingIntegrations: '同步整合檔案中...',
        syncedIntegrations: '已同步 {count} 個整合檔案',
        prunedOrphanedBlockHashes: '已清除 {count} 個孤兒整合雜湊：{files}',
        droppedRetiredHashes: '已清掉 {count} 筆 manifest 紀錄——這些檔案 UDS 已不再出貨，而且本來就已經不在了：',
        droppedForeignSkillHashes: '已清掉 {count} 筆技能紀錄——它們描述的不是 UDS 安裝的檔案。',
        droppedForeignCommandHashes: '已清掉 {count} 筆命令紀錄——UDS 不出貨這些命令。',
        droppedForeignNames: '已從 manifest 清掉 {count} 個技能／命令名稱——UDS 不出貨，或並未安裝。',
        // Success
        updateSuccess: '✓ 標準更新成功！',
        versionUpdated: '版本：{current} → {latest}',
        integrationsSynced: '已同步整合檔案：{count}',
        errorsOccurred: '⚠ {count} 個檔案無法更新：',
        // Skills update
        skillsUpdateAvailable: 'Skills 有可用更新：',
        skillsCurrent: '目前',
        skillsLatest: '最新',
        updateViaMarketplace: '透過 Plugin Marketplace 更新：',
        autoUpdate: '自動更新：重新啟動 Claude Code（啟動時更新）',
        manualUpdate: '手動：執行 /plugin marketplace update asia-ostrich',
        skillsUpdateCommand: '更新方式：uds update --apply --skills',
        // Integrations only
        updatingIntegrationsOnly: '僅更新整合檔案中...',
        noAiToolsConfigured: '⚠ manifest 中未設定任何 AI 工具。',
        runConfigure: '執行 `uds config` 來新增 AI 工具。',
        regeneratingIntegrations: '重新產生整合檔案中...',
        regeneratedIntegrations: '已重新產生 {count} 個整合檔案',
        integrationsSuccess: '✓ 整合檔案更新成功！',
        filesUpdatedList: '已更新的檔案：{files}',
        integrationsErrors: '⚠ {count} 個錯誤：',
        // Sync refs
        syncingRefs: '同步整合參考中...',
        noIntegrationConfigs: '⚠ manifest 中找不到整合設定。',
        integrationConfigsBackfilled: '已從 manifest 重建 {count} 個整合檔的設定。',
        integrationConfigsRequired: '參考同步需要整合設定。',
        thisHappensWhen: '這會發生在：',
        oldVersion: '- 專案使用較舊版本的 UDS 初始化',
        manuallyCopied: '- 整合檔案是手動複製的，不是產生的',
        toFixThis: '要修復這個問題，你可以：',
        reinitialize: '1. 重新初始化專案：uds init（先刪除 .standards/）',
        manuallyUpdateFiles: '2. 手動更新整合檔案',
        expectedCategories: 'manifest.standards 的預期分類：',
        skipping: '跳過 {path}：找不到檔案',
        alreadyInSync: '{path}：已同步',
        unknownTool: '⚠ {path}：未知工具，跳過',
        updated: '✓ 已更新 {path}',
        categoriesChanged: '分類：{old} → {new}',
        failedToUpdate: '✗ 更新 {path} 失敗：{error}',
        updatedCount: '✓ 已更新 {count} 個整合檔案',
        skippedCount: '已跳過 {count} 個檔案（已同步或找不到）',
        // New features discovery
        newFeaturesAvailable: '發現新功能',
        newFeaturesAvailableHint: '提示：您的 AI 工具有新功能可用',
        skillsNotInstalledFor: '以下 AI 工具尚未安裝 Skills：',
        commandsNotInstalledFor: '以下 AI 工具尚未安裝斜線命令：',
        installSkillsNow: '是否要為這些 AI 工具安裝 Skills？',
        installCommandsNow: '是否要為這些 AI 工具安裝斜線命令？',
        selectSkillsToInstall: '選擇要安裝 Skills 的 AI 工具：',
        selectCommandsToInstall: '選擇要安裝斜線命令的 AI 工具：',
        skipSkillsInstallation: '跳過 Skills 安裝',
        skipCommandsInstallation: '跳過斜線命令安裝',
        skipValidationError: '選擇「跳過」時不能同時選擇其他選項',
        skillsLevelQuestion: 'Skills 要安裝到哪裡？',
        projectLevel: '專案層級',
        userLevel: '使用者層級',
        installingNewSkills: '安裝 Skills 中...',
        installingNewCommands: '安裝斜線命令中...',
        newSkillsInstalled: '已為 {count} 個 AI 工具安裝 Skills',
        newSkillsInstalledWithErrors: '安裝 Skills 時發生 {errors} 個錯誤',
        newCommandsInstalled: '已為 {count} 個 AI 工具安裝斜線命令',
        newCommandsInstalledWithErrors: '安裝斜線命令時發生 {errors} 個錯誤',
        // Outdated Skills/Commands
        skillsOutdatedFor: '以下 AI 工具有 Skills 更新：',
        commandsOutdatedFor: '以下 AI 工具有斜線命令更新：',
        selectSkillsToUpdate: '選擇要更新 Skills 的 AI 工具：',
        selectCommandsToUpdate: '選擇要更新斜線命令的 AI 工具：',
        skipSkillsUpdate: '跳過 Skills 更新',
        skipCommandsUpdate: '跳過斜線命令更新',
        updatingSkills: '更新 Skills 中...',
        skillsUpdated: '已為 {count} 個 AI 工具更新 Skills',
        skillsUpdatedWithErrors: '更新 Skills 時發生 {errors} 個錯誤',
        updatingCommands: '更新斜線命令中...',
        commandsUpdated: '已為 {count} 個 AI 工具更新斜線命令',
        commandsUpdatedCounts: '已為 {tools} 個 AI 工具更新 {commands} 個斜線命令：{locations}',
        commandsUpdatedWithErrors: '更新斜線命令時發生 {errors} 個錯誤',
        // New standards detection
        newStandardsFound: '有 {count} 個新標準可用（上游有、這個專案沒有）：',
        installNewStandards: '是否安裝這些新標準？',
        installingNewStandards: '安裝新標準中...',
        newStandardsInstalled: '已安裝 {count} 個新標準',
        // Marketplace detection
        alreadyViaMarketplace: '已透過 Marketplace 安裝',
        marketplaceCoexistNote: '注意：檔案安裝將與 Marketplace 版本並存',
        // Duplicate cleanup
        cleaningDuplicates: '檢查重複安裝...',
        duplicatesFound: '發現重複安裝：',
        duplicatesCleaned: '已清理 {count} 個重複安裝',
        legacyCleaned: '已清理 {count} 個舊版命令檔案',
        noDuplicatesFound: '未發現重複安裝',
        // Post-update integrity check
        missingAfterUpdate: '⚠ 更新後仍有 {count} 個檔案缺失',
        restoreMissingPrompt: '是否批次還原 {count} 個缺失的檔案？',
        restoringMissing: '正在還原缺失的檔案...',
        restoredCount: '已還原 {restored}/{total} 個檔案'
      },

      // configure command
      configure: {
        title: '通用開發標準 - 設定',
        currentConfig: '目前設定：',
        selectOption: '你想要設定什麼？',
        // Menu options
        optionFormat: '格式（AI/Human）',
        optionWorkflow: 'Git 工作流程策略',
        optionMergeStrategy: '合併策略',
        optionOutputLanguage: '產出語言',
        optionTestLevels: '測試層級',
        optionAITools: 'AI 工具 - 新增/移除 AI 整合',
        optionLevel: '採用等級 - 變更等級 1/2/3',
        optionContentMode: '內容模式 - 變更 full/index/minimal',
        optionMethodology: '方法論 - 變更開發方法論',
        optionReleaseMode: '發布模式 - CI/CD、手動或混合',
        optionAll: '全部選項',
        experimental: '[實驗性]',
        // Labels
        gitWorkflow: 'Git 工作流程',
        releaseMode: '發布模式',
        mergeStrategy: '合併策略',
        outputLanguage: '產出語言',
        testLevels: '測試層級',
        // Spinners
        removingIntegrations: '移除整合檔案...',
        integrationsRemoved: '整合檔案已移除',
        updatingConfig: '更新設定...',
        configUpdated: '設定已更新',
        addingStandards: '為更高等級新增標準...',
        standardsAdded: '新標準已新增',
        regeneratingIntegrations: '重新產生整合檔案...',
        regeneratedIntegrations: '已重新產生 {count} 個整合檔案',
        // Messages
        removed: '已移除',
        couldNotRemove: '無法移除',
        noChanges: '未做任何變更。',
        newConfig: '新設定：',
        applyChanges: '套用這些變更？',
        configCancelled: '設定已取消。',
        configSuccess: '✓ 設定更新成功！',
        newOptionsCopied: '已複製 {count} 個選項/標準檔案',
        integrationsRegenerated: '已重新產生 {count} 個整合檔案',
        errorsOccurred: '⚠ 發生 {count} 個錯誤：',
        // Skills and Commands configuration
        optionSkills: 'Skills - 管理 Skills 安裝',
        optionCommands: '命令 - 管理斜線命令',
        noAiToolsConfigured: '未設定 AI 工具',
        addAiToolsFirst: '請先新增 AI 工具：uds config --type ai_tools',
        currentSkillsStatus: '目前 Skills 狀態：',
        currentCommandsStatus: '目前命令狀態：',
        notInstalled: '未安裝',
        skillsAction: '你想對 Skills 做什麼？',
        commandsAction: '你想對命令做什麼？',
        installSkills: '安裝/更新 Skills',
        installCommands: '安裝/更新命令',
        viewStatus: '僅檢視狀態',
        installingSkills: '安裝 Skills 中...',
        installingCommands: '安裝命令中...',
        skillsInstallSuccess: 'Skills 安裝成功',
        skillsInstallPartial: 'Skills 安裝但有部分問題',
        commandsInstallSuccess: '命令安裝成功',
        commandsInstallPartial: '命令安裝但有部分問題',
        totalInstalled: '總共安裝',
        errors: '錯誤',
        noCommandSupportedTools: '未設定支援命令的 AI 工具',
        commandSupportedList: '支援命令的工具：OpenCode、Copilot、Roo Code、Gemini CLI',
        commandsInstalled: '個命令',
        // Smart apply
        applyChangesNow: '是否立即套用變更？（重新產生整合檔案）',
        runUpdateLater: '稍後執行 `uds update --integrations-only` 以套用變更',
        applyingChanges: '正在套用變更...',
        changesApplied: '變更套用成功',
        // Declined features
        previouslyDeclined: '先前已拒絕',
        reinstallDeclinedSkills: '重新安裝已拒絕的 Skills',
        reinstallDeclinedCommands: '重新安裝已拒絕的斜線命令',
        skillsLevelQuestion: 'Skills 要安裝到哪裡？',
        projectLevel: '專案層級',
        userLevel: '使用者層級',
        // Marketplace detection
        viaMarketplace: '透過 Marketplace',
        marketplaceOnly: '僅 Marketplace（無本機檔案）',
        marketplaceCoexistNote: '注意：檔案安裝將與 Marketplace 版本並存'
      },

      // uninstall command
      uninstall: {
        title: 'UDS 解除安裝',
        selectCategories: '選擇要移除的類別：',
        categoryHooks: 'Git Hooks',
        categorySkills: 'Skills 與命令',
        categoryIntegrations: '整合檔案',
        categoryStandards: '標準',
        category_hooks: 'Hooks',
        category_skills: 'Skills',
        category_integrations: '整合檔案',
        category_standards: '標準',
        nothingSelected: '未選擇任何項目。已中止。',
        dryRunMode: '（預覽模式 — 不會修改任何檔案）',
        dryRunHint: '預覽完成。移除 --dry-run 以實際執行。',
        previewTitle: '將執行以下變更：',
        willRemove: '移除',
        willSkip: '跳過',
        confirmUninstall: '確定要執行解除安裝嗎？',
        integrationAction: '如何處理？',
        removeBlockOnly: '僅移除 UDS 區塊（保留使用者內容）',
        deleteEntireFile: '刪除整個檔案',
        skipFile: '跳過此檔案',
        uninstallSuccess: '✓ 解除安裝完成。',
        uninstallPartial: '⚠ 解除安裝完成但有錯誤。',
        removed: '已移除',
        skippedLabel: '已跳過',
        errorsLabel: '錯誤',
        cannotPrompt: '無法詢問確認：目前沒有可回答提示的終端機（非互動 shell、CI 或管線）。',
        cannotPromptHint: '尚未變更任何檔案。請加上 --yes 事先確認，或加上 --dry-run 預覽變更。',
        promptClosed: '提示在回答前被關閉。尚未變更任何檔案。',
        promptClosedMidRun: '執行途中提示被關閉。已完成的步驟維持完成；請再執行一次 `uds uninstall` 完成其餘部分。'
      }
    }
  },

  'zh-cn': {
    // Common labels
    recommended: '推荐',
    advanced: '高级',
    checkboxHint: '（空格选择、A 全选/取消、Enter 确认）',
    listHint: '（使用方向键选择，Enter 确认）',

    // 更新通知
    updateNotice: {
      header: '有新版本可用',
      command: 'npm update -g universal-dev-standards（或 yarn global upgrade / pnpm update -g）',
      disableHint: '设置 UDS_NO_UPDATE_CHECK=1 可关闭',
      newFeatures: '新版有 {count} 项新功能可开，升级后运行 `uds check` 查看'
    },

    // XSPEC-537：新功能登记表（`cli/opt-in-features.json`）。每一行自己那句话前后的字。
    optInHints: {
      line: 'ℹ {description}开启：{enable}。不要再提示：{dismiss}（会把选择记在 manifest）。',
      defaultOnNote: '（将于 {version} 起默认开启。）',
      registryUnreadable: '! 读不到新功能清单（{error}）。这个项目还没开的新功能目前列不出来；不影响这个命令的结果。',
      dismissedRecorded: '已记录：这个项目之后不会再被问到“{code}”。开启该功能时这条记录会自动清掉：{enable}',
      dismissedWouldRecord: '会记录：这个项目之后不会再被问到“{code}”（--plan 不写入）。',
      dismissUnknown: '没有“{code}”这个新功能。已登记的代号：{codes}',
      dismissNoManifest: '无法记录这个选择：这个项目没有可读的 .standards/manifest.json。'
    },

    // 看板 #77（XSPEC-516 后续）：文件或文件夹步骤失败、但原因不是程序错误的两种情况：短暂的文件锁，或真的权限不足。
    // 由 src/utils/transient-fs.js 使用；{placeholders} 在那里填入。
    fsErrors: {
      couldNot: {
        copy: '无法复制“{source}”到“{path}”',
        createFolder: '无法创建文件夹“{path}”',
        generic: '无法{action}“{path}”'
      },
      what: { file: '文件', folder: '文件夹' },
      locked: '{lead}：{what}被其他程序锁定（{code}）。UDS 试了 {attempts} 次、共 {seconds} 秒，锁一直没有解开。' +
        '可能的原因：杀毒软件实时扫描、Windows 搜索索引、云同步软件（OneDrive、Dropbox），或正开着这个文件的编辑器。' +
        '请关掉正在使用它的程序，或把项目文件夹加入杀毒软件的排除列表，然后再运行一次命令。（原始错误：{original}）',
      permissionDenied: '{lead}：权限不足（{code}）。这看起来是权限问题，不是暂时的文件锁定。{tried}{found}' +
        '请检查：{check}修好权限后，再运行一次命令。（原始错误：{original}）',
      permissionTried: 'UDS 试了 {attempts} 次、共 {seconds} 秒，错误一直没有变。',
      permissionFound: 'UDS 实际检查的结果：{reason}。',
      checkFile: '（1）文件没有被设成只读；（2）你的账号可以读取来源，也可以写入该文件与它所在的文件夹（所有者与权限；Windows 请看文件夹属性里的“安全”选项卡）；（3）该文件夹不在只读磁盘或受保护的位置。',
      checkFolder: '（1）该文件夹或它的上一层没有被设成只读；（2）你的账号可以在上一层文件夹里创建文件夹（所有者与权限；Windows 请看上一层文件夹属性里的“安全”选项卡）；（3）上一层不在只读磁盘或受保护的位置。',
      reasons: {
        sourceUnreadable: '来源“{source}”无法打开读取（{code}）',
        targetUnwritable: '“{path}”无法打开写入（{code}）：它是只读，或这个账号没有写入权限',
        folderUnwritable: '无法在文件夹“{folder}”里创建文件（{code}）',
        folderCannotBeMade: '无法在文件夹“{folder}”里创建文件夹（{code}）'
      }
    },
    // XSPEC-458：UDS 有发布、这个项目没有的标准
    availableStandards: {
      title: '上游有、项目没装（{count} 个）',
      none: '上游有、项目没装：没有。UDS 默认安装的标准，这个项目都已经有了。',
      categoryLine: '{category}（{count}）',
      installHint: '要装其中一个：uds update --apply --add-standard <id>（可重复该选项装多个；先加 --plan 预览）',
      othersLine: '上面没列出的另有 {count} 个标准，属于 `uds init` 从不安装的类别（{breakdown}）；它们仍可用 --add-standard 指名安装。',
      recommendedTitle: '建议安装的 core 标准，尚未安装（{count} 个）——可选：`uds init` 默认不装',
      recommendedApply: '有 {count} 个建议安装的 core 标准没装（{ids}）；它们是可选的（`uds init` 默认不装）。用 uds update --plan 查看。',
      checkRecommended: '可选：有 {count} 个建议安装的 core 标准未安装（{ids}）— `uds init` 默认不装；需要的话执行 `uds update --plan` 看安装指令',
      frictionRecommended: '{count} 个建议安装的 core 标准未安装（可选）',
      applySummary: '上游有 {count} 个标准没装在这个项目（没有为它们改动任何文件）。',
      applyHint: '查看：uds update --plan    安装其中一个：uds update --apply --add-standard <id>',
      checkLine: '上游有 {count} 个标准未安装 — 执行 `uds update --plan` 查看',
      checkNone: '上游有、项目没装的标准：没有（只计 `uds init` 默认会装的）',
      addUnknown: '未知的标准 id“{id}”：不在登记表里。最相近的 id：',
      addAlreadyInstalled: '“{id}”已安装，不需要再加。',
      addOtherMeans: '“{id}”属于 {category} 类，不是 .standards/ 里的标准文件，--add-standard 不安装它（它由语言、集成、模板的选项安装）。',
      addNoSource: '“{id}”在这个项目的格式（{format}）下没有来源文件，无法安装。',
      addNothingDone: '没有改动任何东西。执行 `uds update --plan` 查看计划的其余部分。',
      addNeedsMode: '--add-standard 要搭配 --plan 或 --apply。例：uds update --apply --add-standard <id>',
      addCannotCombine: '--add-standard 不能与 {flag} 同时使用。',
      reportHeldBack: '没有要发送的内容：上面“可用标准未安装”那一项是给你自己处理的，不是给 UDS 维护者的反馈。',
      frictionStandard: '{count} 个可用标准未安装',
      frictionSuggestion: '执行 `uds update --plan` 查看；用 `uds update --apply --add-standard <id>` 安装其中一个'
    },

    // dev-platform #310：标准声明的强制钩子，以及它在这个项目有没有接上
    decisionRecords: {
      askTitle: '架构决策记录：每份要写多少“万一选错”的内容？',
      levels: {
        off: '关：不多写，也不检查',
        'hard-to-reverse': '只用在难回头的决定：加写会怎么失败、最强的反对意见、哪天回头看什么（多用的 token：尚未测量）',
        every: '每个决定都做：全部都写这三件事（多用的 token：尚未测量）'
      },
      defaulted: '决策记录：难回头的决定要加写会怎么失败、最强的反对意见、哪天回头看。多用的 token：尚未测量。更改：uds config set decisionRecords off|hard-to-reverse|every',
      nowSet: '决策记录已设为：',
      badValue: 'decisionRecords 只能是 off、hard-to-reverse 或 every。没有做任何改动。',
      notInitialized: '这个项目没有 .standards/manifest.json，请先运行 uds init。没有做任何改动。',
      unreadable: '读不懂 .standards/manifest.json（{why}）。没有做任何改动。',
      notRecorded: '还没选过（uds update 会问）',
      head: '[decision-records] docs/adr 有 {count} 份新增或改过的记录：{open} 处要看。这里只查有没有写，不判断写得好不好。',
      missing: '{file}：没写：{items}',
      badDate: '{file}：“回头看的日期”不是日期：{value}（请写 YYYY-MM-DD）',
      confirm: '{file}：请确认。它标成容易回头，内容却提到“{word}”。',
      due: '{file}：{on} 起该回头看了。当初的预期结果：{expected}',
      noVerdict: '{file}：写了实际结果，还没写判断检讨。',
      howToReview: '请写“实际结果”，再写“判断检讨”：符合预期、判断错了，或判断没错、运气不好。',
      couldNotLook: '⚠ [decision-records] 没有检查：读不到 docs/adr（{why}）',
      comma: '、',
      items: {
        reversibility: '能不能回头（容易或难）',
        cause: '最可能的失败原因',
        leadsTo: '接着会引起什么',
        objection: '最强的反对意见',
        whyStill: '为什么仍然这样选',
        assumptions: '靠哪些假设',
        expected: '预期结果',
        reviewOn: '回头看的日期'
      }
    },
    endingReport: {
      hint: '固定三段：已开启。改过文件或运行过命令的回合，结尾要写做了什么、有没有坏掉、要你做什么（Claude Code、Codex；英文与繁体中文）。关闭：uds config set threePartReport off',
      turnedOn: '固定三段：已开启，下一个回合生效。需要已安装回合结束 hook（uds update --with-hooks）。',
      turnedOff: '固定三段：已关闭。收尾表是另一个设置（blockerTable），没有改动。',
      badValue: 'threePartReport 只能是 on 或 off。没有做任何改动。'
    },
    endingTable: {
      hint: '收尾表：已开启。改过文件或运行过命令的回合，结尾要用表格写明每件事卡在谁身上（Claude Code、Codex；英文与繁体中文）。关闭：uds config set blockerTable off',
      turnedOn: '收尾表：已开启，下一个回合起生效。需要装有回合结束 hook（uds update --with-hooks）。',
      turnedOff: '收尾表：已关闭。“说了下一步却没做”的检查不受影响。',
      badValue: 'blockerTable 只能是 on 或 off。没有做任何改动。',
      unreadable: '读不懂 .uds/config.json（{why}）。没有做任何改动。'
    },
    hookWiring: {
      entryLine: '{event}{matcher} -> {script}   （标准：{standard}，severity：{severity}）',
      shortLine: '{tool}：{event}{matcher} -> {script}，severity：{severity}',
      planTitle: '    将接上的钩子（{count} 条）：',
      applyTitle: '    已接上的钩子（{count} 条）：',
      noteAlreadyWired: ' [已接上，不动]',
      notWiredStandards: '    未接上：{count} 个带 hook 的标准没有安装在这个项目（{standards}）。要接就先安装：uds update --add-standard <id>',
      severityUnknown: '未声明',
      checkTitle: 'ℹ [hooks] 有 {count} 个已安装的标准声明了强制钩子，但在这个项目没有接上：',
      checkLine: '  - {tool}: {line} — {reason}',
      reasonNoConfig: '{config} 里没有这一条',
      reasonNoScript: '{script} 没有安装',
      reasonBoth: '{config} 里没有这一条，{script} 也没有安装',
      checkFix: '  钩子没跑之前，这个标准只是一段说明，不是强制。安装：uds update --with-hooks（先预览：uds update --plan --with-hooks）。这一行不影响合规判定。',
      checkAllWired: '已安装标准声明的强制钩子：{count} 条全部已接上',
      addHint: 'ℹ {standard} 声明了强制钩子：{hooks}。--add-standard 只安装标准文件；钩子没有装，所以在它装上之前，这个标准只是一段说明，不是强制。安装钩子：uds update --with-hooks（先预览：uds update --plan --with-hooks）'
    },

    // Sweep Command
    sweep: {
      title: '自动清理：代码整理',
      description: '正在扫描变更的文件，检查调试代码和质量问题...',
      scanning: '正在扫描变更的文件...',
      scanComplete: '扫描完成',
      summaryTitle: '摘要',
      filesScanned: '扫描文件数',
      issuesFound: '发现问题数',
      issuesFixed: '已修复问题数',
      issuesByType: '问题类型统计',
      fileDetails: '文件详情',
      dryRunHint: '这是预览模式。使用 --fix 应用变更。',
      example: '示例',
      noIssues: '没有发现问题。您的代码很干净！',
      reportSaved: '报告已保存至',
      error: '清理失败'
    },

    // Spec Command (Micro-Spec)
    spec: {
      noIntent: '错误：请提供意图描述。',
      example: '示例',
      createTitle: '微规格生成',
      analyzing: '正在分析您的意图...',
      generating: '正在生成微规格...',
      generated: '微规格已生成',
      confirmQuestion: '您想如何处理？',
      confirm: '确认并继续',
      edit: '编辑规格',
      skip: '跳过（保留为草稿）',
      discard: '放弃',
      confirmed: '规格已确认，准备实现！',
      editHint: '编辑规格于：',
      confirmLater: '准备好后执行 `uds spec confirm <id>`',
      discarded: '规格已放弃。',
      savedAsDraft: '规格已保存为草稿。',
      autoConfirmed: '规格已自动确认。',
      savedTo: '已保存至',
      specId: '规格 ID',
      error: '生成规格失败',
      listTitle: '微规格列表',
      noSpecs: '没有找到微规格。',
      statusUnparsed: '格式：SDD（状态未解析）',
      createHint: '使用以下命令创建：uds spec create "您的意图"',
      total: '总计',
      noId: '错误：请提供规格 ID。',
      notFound: '找不到规格：',
      archived: '规格已成功归档。',
      deleteConfirm: '确定要删除此规格吗？',
      deleteCancelled: '删除已取消。',
      deleted: '规格已删除。'
    },

    // Display Language (first prompt - English only since language not yet selected)
    displayLanguage: {
      title: 'Display Language',
      description: '选择 CLI 消息和 AI Agent 指示的语言',
      question: 'Select display language:',
      choices: {
        en: 'English',
        'zh-tw': '繁體中文 (Traditional Chinese)',
        'zh-cn': '简体中文 (Simplified Chinese)'
      },
      explanations: {
        en: '  → CLI messages and AI Agent instructions will be in English',
        'zh-tw': '  → CLI 訊息和 AI Agent 指示將使用繁體中文',
        'zh-cn': '  → CLI 消息和 AI Agent 指示将使用简体中文'
      }
    },

    // Content Mode
    contentMode: {
      title: '内容模式:',
      description: '控制 AI 助手的配置文件中嵌入多少规范内容',
      description2: '（影响 Claude Code CLAUDE.md, Cursor .cursorrules, Copilot 指示档等）',
      question: '选择内容模式：',
      labels: {
        index: '标准',
        minimal: '最小化'
      },
      choices: {
        index: '摘要 + 任务对照表，AI 知道何时读哪个规范',
        minimal: '仅文件参考，适合搭配 Skills 使用'
      },
      explanations: {
        index: [
          '  → 包含规则摘要 + MUST/SHOULD 任务对照表',
          '  → AI 能判断"做什么任务时要读哪个规范"',
          '  → 平衡 Context 使用量和合规程度'
        ],
        minimal: [
          '  → 仅包含 .standards/ 文件清单',
          '  → AI 需要主动读取规范文件',
          '  → 适合搭配 Skills（Skills 会提供实时指引）'
        ]
      }
    },

    // Adoption Level
    level: {
      title: '采用等级:',
      description: '选择要采用的标准数量，等级越高涵盖越完整',
      question: '选择采用等级：',
      labels: {
        1: 'Level 1: 入门',
        2: 'Level 2: 专业',
        3: 'Level 3: 完整'
      },
      choices: {
        1: '提交规范、反幻觉、签入检查等 6 项核心',
        2: '加入测试、Git 流程、错误处理共 12 项',
        3: '含版本控制、日志、SDD 全部 16 项'
      },
      details: {
        1: [
          '  包含：commit-message, anti-hallucination, checkin-standards,',
          '        code-review-checklist, changelog, versioning'
        ],
        2: [
          '  包含 Level 1 全部，加上：',
          '        testing, git-workflow, error-code, logging, documentation, naming'
        ],
        3: [
          '  包含 Level 1+2 全部，加上：',
          '        spec-driven-development, test-completeness, api-design, security'
        ]
      }
    },

    // Standards Format
    format: {
      title: '标准格式:',
      description: '选择标准文件的格式，影响 AI 读取效率和人类可读性',
      question: '选择标准格式：',
      labels: {
        ai: '精简',
        human: '详细',
        both: '两者'
      },
      choices: {
        ai: 'YAML 格式，token 少，AI 解析快',
        human: '完整 Markdown，含范例说明，适合团队学习',
        both: '两种都装，AI 用 YAML，人用 Markdown'
      },
      explanations: {
        ai: '  → 文件较小（约 50% token），AI 处理效率高',
        human: '  → 包含完整范例和说明，适合新成员学习规范',
        both: '  → 文件数量加倍，但兼顾 AI 效率和人类可读性'
      }
    },

    // Standards Scope
    scope: {
      title: '标准安装范围:',
      description: '选择要安装多少标准文件到项目中',
      description2: '（已安装 Skills，可选择精简安装）',
      question: '选择安装范围：',
      labels: {
        minimal: '精简',
        full: '完整'
      },
      choices: {
        minimal: '只装参考文档，Skills 实时提供任务导向指引',
        full: '安装所有标准文件，不仅只依赖 Skills'
      },
      explanations: {
        minimal: [
          '  → .standards/ 只包含参考文档（约 6 个文件）',
          '  → Skills 会在你执行任务时提供实时指引'
        ],
        full: [
          '  → .standards/ 包含全部标准（约 16 个文件）',
          '  → 即使 Skills 不可用也能查阅完整规范',
          '  → 注意：文件越多，AI Context Window 使用量越大'
        ]
      }
    },

    // Git Workflow
    gitWorkflow: {
      title: 'Git 工作流:',
      description: '选择分支策略，影响团队协作和发布流程',
      question: '选择 Git 分支策略：',
      labels: {
        'github-flow': 'GitHub Flow',
        gitflow: 'Gitflow',
        'trunk-based': 'Trunk-Based'
      },
      choices: {
        'github-flow': '简单 PR 流程，适合持续部署',
        gitflow: 'develop/release 分支，适合定期发布',
        'trunk-based': '直接提交 main + feature flags，适合成熟 CI/CD'
      },
      details: {
        'github-flow': [
          '  → main + feature branches，通过 PR 合并',
          '  → 适合：小团队、持续部署、Web 应用'
        ],
        gitflow: [
          '  → main + develop + feature/release/hotfix branches',
          '  → 适合：大型项目、排程发布、需要多版本维护'
        ],
        'trunk-based': [
          '  → 主要在 main 开发，用 feature flags 控制功能',
          '  → 适合：成熟 CI/CD、高频部署、资深团队'
        ]
      }
    },

    // Release Mode
    // `uds init` 可选的 uds.project.yaml 步骤的提问（XSPEC-482 R13：原本每种语言都是英文）。
    projectContract: {
      confirmCreate: '要创建 uds.project.yaml（项目命令契约）吗？',
      title: '📋 项目命令契约（uds.project.yaml）',
      intro1: '告诉 UDS 这个项目如何执行标准命令（与编程语言无关）。',
      intro2: '按 Enter 接受建议值，或自行输入。留空表示跳过。',
      detected: '检测到的建议值：',
      alreadyExists: 'uds.project.yaml 已存在。',
      keptSections: '这些区段会原封不动保留：{sections}。',
      noOtherSections: '它没有其他区段。',
      updateQuestion: '要更新现有 uds.project.yaml 里的命令（test、lint、build、security）吗？{kept}',
      replaceQuestion: '现有的 uds.project.yaml 无法当作 YAML 读取，所以其中内容都无法保留。要整份替换吗？',
      skippedKeeping: '已跳过——保留现有的 uds.project.yaml',
      commandOptional: '{intent} 命令（可选）：',
      commandDefault: '{intent} 命令（默认：{value}）：',
      noneEntered: '没有输入任何命令——未创建 uds.project.yaml。',
      updated: '✔ uds.project.yaml 已更新（其他区段保持原样）',
      created: '✔ 已创建 uds.project.yaml',
      path: '路径：{path}'
    },
    releaseMode: {
      title: '发布模式:',
      description: '选择发布模式，影响版本如何发布',
      question: '选择发布模式：',
      choices: {
        'ci-cd': 'CI/CD 自动发布（GitHub Actions、GitLab CI 等）',
        manual: '手动打包部署（RC 工作流程）',
        hybrid: 'CI 构建 + 手动部署'
      },
      details: {
        'ci-cd': [
          '  → 自动化：推送 tag → CI 构建 → 发布',
          '  → 适合：开源项目、npm/PyPI 包、SaaS'
        ],
        manual: [
          '  → 打包 → 部署到测试机 → 测试 → 晋升到正式机',
          '  → 适合：本地部署、隔离环境、手动 QA'
        ],
        hybrid: [
          '  → CI 构建产物，但部署是手动的',
          '  → 适合：受监管行业、多阶段审批'
        ]
      }
    },

    // Merge Strategy
    mergeStrategy: {
      title: '合并策略:',
      description: '选择合并策略，影响 Git 历史记录的呈现方式',
      question: '选择合并策略：',
      labels: {
        squash: 'Squash',
        'merge-commit': 'Merge Commit',
        'rebase-ff': 'Rebase + FF'
      },
      choices: {
        squash: '每个 PR 一个 commit，历史干净',
        'merge-commit': '保留完整分支历史，建立合并 commit',
        'rebase-ff': '线性历史，需要 rebase，进阶'
      },
      details: {
        squash: [
          '  ✓ 历史干净，容易回滚',
          '  ✗ 遗失分支中的个别 commit 细节'
        ],
        'merge-commit': [
          '  ✓ 保留完整开发历史，可追溯',
          '  ✗ 历史较复杂，有合并分岔'
        ],
        'rebase-ff': [
          '  ✓ 完全线性历史，最干净',
          '  ✗ 需要团队熟悉 rebase 操作'
        ]
      }
    },

    // Test Levels
    testLevels: {
      title: '测试覆盖:',
      description: '选择要包含的测试层级（测试金字塔）',
      description2: '百分比为建议的覆盖率比例',
      question: '选择测试层级：',
      labels: {
        'unit-testing': '单元测试',
        'integration-testing': '集成测试',
        'system-testing': '系统测试',
        'e2e-testing': 'E2E 测试'
      },
      choices: {
        unit: '测试个别函数，快速反馈',
        integration: '测试组件互动、API 调用',
        system: '测试完整系统行为',
        e2e: '测试使用者流程（透过 UI）'
      },
      pyramid: [
        '  测试金字塔 (Test Pyramid):',
        '        /\\         ← E2E (少量，慢)',
        '       /  \\        ← System',
        '      /----\\       ← Integration',
        '     /------\\      ← Unit (大量，快)'
      ]
    },

    // Content Mode Change (configure)
    contentModeChange: {
      currentMode: '目前模式:',
      warning: '变更 Content Mode 将重新生成所有 AI 工具配置文件',
      explanations: {
        index: '  → AI 会根据任务对照表判断何时读取规范',
        minimal: '  → AI 需主动读取规范，建议搭配 Skills'
      }
    },

    // AGENTS.md 通用输出
    agentsMdPrompt: {
      title: 'AGENTS.md（通用标准）',
      description: 'AGENTS.md 是 AAIF 管理的开放标准，60K+ 开源项目采用。',
      description2: '生成后，Copilot、Jules、Codex 等工具可自动读取您的项目标准。',
      question: '是否生成 AGENTS.md 作为通用标准摘要？'
    },

    // AI Tools Selection
    aiTools: {
      title: 'AI 开发工具',
      description: '选择你在此项目中使用的 AI 编程助手',
      question: '你使用哪些 AI 工具？',
      separators: {
        dynamicSkills: '── 动态 Skills ──',
        staticRules: '── 静态规则文件 ──',
        agentsMd: '── AGENTS.md 工具 ──',
        gemini: '── Gemini 工具 ──'
      },
      choices: {
        claudeCode: '',
        none: '无 / 跳过'
      }
    },

    // Skills Installation Location
    skillsLocation: {
      title: 'Skills 安装位置:',
      description: '选择 Skills 的安装位置',
      descriptionWithTools: 'Skills 将支持:',
      question: 'Skills 要安装在哪里？',
      questionMulti: '选择要安装 Skills 的位置：',
      marketplaceWarning: 'Claude Code Skills 已通过 Marketplace 安装',
      coexistNote: '文件安装将与 Marketplace 版本并存',
      separatorFileInstall: '── 或选择文件安装位置 ──',
      validationNoMix: '选择「跳过」时不能同时选择其他选项',
      installCount: '将安装 Skills 到 {count} 个位置',
      gitSharingHint: '提示：将 .claude/skills/ 加入版本控制，即可与团队共享',
      choices: {
        marketplace: '技能改由插件提供，这个项目不会写入任何技能文件',
        userLevel: '用户层级',
        projectLevel: '项目层级',
        user: '跨项目共享',
        project: '仅限此项目',
        none: '不安装 Skills'
      },
      explanations: {
        marketplace: '  → 只支持 Claude Code、只有英文技能文本、只跟正式版\n  → 项目内不放文件\n  → 执行: /plugin install universal-dev-standards@asia-ostrich',
        user: '  → Skills 可在所有项目中使用',
        project: '  → 建议将 .claude/skills/ 加入 .gitignore',
        none: '  → 完整标准将复制到 .standards/'
      },
      warnings: {
        duplicateLevel: '同一 Agent 同时选了两个层级，保留项目层级（可通过 Git 共享）'
      }
    },

    // Marketplace Installation Guide
    marketplaceInstall: {
      claudeCodeTip: '下方已预先勾选：把技能装进这个项目（主要路径）。Claude Code 另有插件，是有限制的替代方式（只支持 Claude Code、只有英文技能文本、只跟正式版、项目内不放文件）。要用插件，请取消下方所有勾选，再执行：',
      guide: '请在 Claude Code 中执行以下指令：',
      note: '安装完成后，Skills 将自动加载并保持更新。',
      alreadyInstalled: 'Marketplace 插件已安装。',
      version: '版本'
    },

    // Commands Installation
    commandsInstallation: {
      title: '斜杠命令安装',
      description: '以下 AI Agent 支持斜杠命令：',
      question: '选择要安装斜杠命令的 AI Agent',
      questionMulti: '选择要安装斜杠命令的位置：',
      installCount: '将为 {count} 个 AI Agent 安装 15 个斜杠命令',
      validationNoMix: '无法同时选择「跳过」和其他选项',
      gitSharingHint: '提示：将 .claude/commands/ 加入版本控制，即可与团队共享',
      choices: {
        skip: '跳过（使用 Skills 替代）',
        userLevel: '用户级别',
        projectLevel: '项目级别'
      },
      explanations: {
        user: '  → 命令适用于您所有的项目',
        project: '  → 命令仅适用于此项目'
      },
      warnings: {
        duplicateLevel: '同一 Agent 同时选了两个层级，保留项目层级（可通过 Git 共享）'
      }
    },

    // Output Language
    outputLanguage: {
      title: '产出语言:',
      description: '选择 AI 产出的语言',
      question: '选择产出语言：',
      choices: {
        english: '标准国际格式',
        chinese: '适合中文团队（提交信息使用繁体；简体请选双语）',
        bilingual: '英文和中文并用'
      },
      labels: {
        english: 'English',
        // Issue #254: this option installs the traditional-chinese commit option (no simplified one ships),
        // so the label must say so. Simplified Chinese reaches commits only through the bilingual option.
        chinese: '繁体中文',
        bilingual: '双语'
      }
    },

    // Integration Configuration
    integration: {
      // promptIntegrationMode
      mode: {
        title: '集成配置:',
        description: '配置 AI 助手规则文件的生成方式（影响 CLAUDE.md, .cursorrules, GEMINI.md 等）',
        question: '你想如何配置集成文件？',
        labels: {
          default: '默认',
          custom: '自定义',
          merge: '合并'
        },
        choices: {
          default: '使用标准规则集',
          custom: '选择要包含的特定规则',
          merge: '与现有规则文件合并'
        }
      },
      // promptRuleCategories
      categories: {
        title: '规则类别:',
        description: '选择要包含在集成文件中的标准',
        question: '选择规则类别：',
        validation: '请至少选择一个类别'
      },
      // Category labels for display
      categoryLabels: {
        'anti-hallucination': '反幻觉协议',
        'commit-standards': '提交消息标准',
        'code-review': '代码审查',
        testing: '测试标准',
        documentation: '文档标准',
        'git-workflow': 'Git 工作流',
        'error-handling': '错误处理',
        'project-structure': '项目结构'
      },
      // promptLanguageRules
      languageRules: {
        title: '语言特定规则:',
        description: '包含编程语言特定的编码标准',
        question: '包含语言特定规则：'
      },
      // promptExclusions
      exclusions: {
        title: '自定义排除:',
        description: '指定要排除执行的规则或模式',
        question: '是否要添加自定义排除？',
        inputPrompt: '输入排除模式（用逗号分隔）：'
      },
      // promptCustomRules
      customRules: {
        title: '项目特定规则:',
        description: '添加项目特定的自定义规则',
        question: '是否要添加项目特定的自定义规则？',
        inputPrompt: '输入自定义规则（留空结束）：'
      },
      // promptMergeStrategy (for integration files)
      mergeStrategy: {
        title: '检测到现有规则:',
        description: '选择如何处理现有规则',
        question: '如何处理现有规则？',
        choices: {
          append: '在现有规则后添加',
          merge: '智能合并（避免重复）',
          overwrite: '以新规则替换',
          keep: '保留现有，跳过安装'
        }
      },
      // promptDetailLevel
      detailLevel: {
        title: '规则详细程度:',
        description: '选择生成规则的详细程度',
        question: '选择规则详细程度：',
        choices: {
          minimal: '仅基本规则（约 50 行）',
          standard: '平衡覆盖（约 150 行）',
          comprehensive: '完整文档（约 300+ 行）'
        },
        labels: {
          minimal: '精简',
          standard: '标准',
          comprehensive: '详尽',
          complete: '完整'
        }
      },
      // promptRuleLanguage
      ruleLanguage: {
        question: '选择规则文件语言：',
        choices: {
          en: 'English',
          zhCn: '简体中文',
          bilingual: '双语'
        }
      },
      // Other messages
      noExistingFile: '找不到现有规则文件，使用默认模式。'
    },

    // Methodology
    methodology: {
      title: '开发方法论:',
      experimental: '⚠️  [实验性] 此功能将在 v4.0 重新设计',
      description: '选择指导开发流程的方法论',
      question: '你想使用哪种开发方法论？',
      labels: {
        tdd: 'TDD',
        bdd: 'BDD',
        sdd: 'SDD',
        atdd: 'ATDD',
        none: '无'
      },
      choices: {
        tdd: '测试驱动开发 (Red → Green → Refactor)',
        bdd: '行为驱动开发 (Given-When-Then)',
        sdd: '规格驱动开发 (先规格、后代码)',
        atdd: '验收测试驱动开发',
        none: '不使用特定方法论'
      }
    },

    // Unified config menu (uds config with no arguments)
    config: {
      menuQuestion: '您想要配置什么？',
      menuProjectSettings: '项目设置（级别、AI 工具、Skills、格式、工作流...）',
      menuPreferences: '偏好设置（UI 语言、HITL 阈值、Vibe Coding）',
      menuShowConfig: '显示当前配置（JSON）',
      // Preferences / Vibe Coding init
      initTitle: 'UDS 配置向导',
      initQuestion: '您想要配置什么？',
      vibeMode: 'Vibe Coding 模式 - AI 辅助开发',
      missionMode: 'Mission 模式 - 目标导向开发',
      customMode: '自定义 - 单独设置选项',
      customHint: '使用：uds config set <key> <value>',
      vibeModeTitle: 'Vibe Coding 配置',
      vibeModeDesc: '配置 UDS 以进行自然语言驱动开发',
      selectPreset: '选择预设方案：',
      presets: {
        relaxed: {
          name: '宽松（原型/黑客松）',
          description: '最大速度、最少中断。适合快速原型开发。'
        },
        balanced: {
          name: '平衡（推荐）',
          description: '速度与安全的良好平衡。确认关键操作。'
        },
        strict: {
          name: '严格（生产环境）',
          description: '最大安全性。确认大多数操作。适合生产代码。'
        }
      },
      applyingPreset: '应用预设方案：',
      confirmApply: '应用这些设置？',
      cancelled: '配置已取消。',
      vibeEnabled: 'Vibe Coding 模式已启用！',
      nextSteps: '后续步骤：',
      useSpec: '生成规格：',
      useSweep: '清理代码：',
      useQuickstart: '探索工作流程示例：',
      // Display Language
      displayLanguageOption: '显示语言 - 更改 UI 语言',
      currentLanguage: '当前语言',
      noLanguageChange: '语言未更改。',
      languageUpdated: '显示语言已更新！',
      regenerateForLanguage: '是否重新生成 AI 工具集成文件以使用新语言？'
    },

    // Command output messages
    commands: {
      personal: {
        needsGit: '--personal 要通过 git 隐藏文件，但这个文件夹不在 git 仓库里。没有安装任何东西。',
        conflict: '--personal 只写 CLAUDE.local.md，不能和 --claude-target project 或 --content-layout layered 一起用。没有安装任何东西。',
        leftAlone: '团队已提交这些文件，所以没有动：{files}。只读这些文件的工具不会拿到 UDS 的指示。',
        hidden: '✓ 个人安装：UDS 刚产生的 {count} 个文件不会出现在 git 状态里。已加入 {file}：',
        removed: '已从 {file} 移除 UDS 的清单。',
        trackedChanged: '⚠ 这个命令改到了团队已提交的文件，提交前请用 `git diff` 看过：',
        failed: '✗ 无法更新 git 里的个人文件清单：{error}'
      },
      // XSPEC-500：skill 按哪一个能力层组合（fast／standard／capable）
      capabilityTier: {
        tierDescriptions: {
          fast: 'fast：照字面执行的模型，需要把步骤写出来',
          standard: 'standard：一般用途的模型（默认）',
          capable: 'capable：上限高的模型，给目标与约束比给步骤清单做得更好'
        },
        sources: {
          flag: '--capability-tier',
          'install-yaml': '.uds/install.yaml',
          calibration: '校准标签',
          asked: '你的回答',
          default: '默认'
        },
        askTitle: '你搭配这些 skill 使用的模型属于哪个能力层？（不由型号名称决定，只有校准量得出来）',
        modelDetected: 'ℹ {tool} 设置的模型是“{model}”。这只告诉 UDS 你用哪个模型，不决定能力层。',
        initNonInteractive: 'ℹ 能力层：standard（默认：没有任何设置说要别的）。要选别的，用 --capability-tier <fast|standard|capable>，或在 .uds/model-calibration.yaml 放校准标签。',
        initChosen: '能力层：{tier}（{source}）',
        invalidTier: '✗ 不认识的能力层“{value}”（来源：{source}）。请用 fast、standard、capable 其中之一。',
        ignoredFlag: '! --capability-tier 只在搭配 --plan 或 --apply 时生效；这里被忽略。',
        pending: '! 有一项能力层变更待处理：{from} → {to}（{source}）。执行 `uds update --plan` 看会改写哪些 skill，再执行 `uds update --apply`。',
        planHeader: '能力层：{from} → {to}（来源：{source}）',
        planRewrites: '  将改写 {count} 个 skill：{skills}',
        planRewritesNone: '  skill 内容没有变动：没有任何 skill 出货不同的 {to} 层。只把这个选择记进 manifest。',
        planLocalKept: '  你放在 .uds/skill-overlays/ 的自定义覆盖层会保留，并排在最后。',
        confirmRecord: '要记录这项能力层变更（{from} → {to}）吗？',
        labelStale: '! 校准标签 {file} 已有 {days} 天（模型：{model}）。超过 {max} 天请重新量测。',
        labelMismatch: '! 校准标签 {file} 是在“{labelModel}”上量的，但 {tool} 现在设的是“{model}”。换过模型请重新量测。',
        labelInvalid: '! 校准标签 {file} 没有采用：{reason}'
      },
      // Common messages used across commands
      common: {
        // git commit-msg hook（决策 659甲，看板 #225）：`uds init` / `uds update` / `uds check` 对它的说明
        commitMsgHookInstalled: '✓ 已安装 git commit-msg hook（{file}）：无论用哪个 AI 工具（或没用）提交，格式不合的提交信息都会被拦下。可用 --no-git-hooks 关闭。',
        preCommitDisabled: 'pre-commit 检查：已关闭（这个项目选择不装）。要重新开启请执行 `uds update --git-hooks`。',
        preCommitRemoved: '✓ 已移除 UDS 的 pre-commit 检查（{file}）。',
        preCommitWouldRemove: '将会移除 UDS 的 pre-commit 检查（{file}）。',
        preCommitWouldInstall: '将会装回 UDS 的 pre-commit 检查。',
        preCommitKeptDisabled: '⚠ git hook 已关闭，但 {file} 里仍有不是 UDS 写入的内容会执行 UDS 检查，所以没有动它。',
        hooksPathUnset: '✓ 已取消 git core.hooksPath：它指向 .husky，而那里已经没有 hook。',
        hooksPathWouldUnset: '将会取消 git core.hooksPath：它指向 .husky，而那里不会再有 hook。',
        commitMsgHookUpdated: '✓ 已把 git commit-msg hook（{file}）更新为这个 UDS 版本。',
        commitMsgHookCurrent: '✓ git commit-msg hook 已就位（{file}）',
        commitMsgHookWouldInstall: '将会安装 git commit-msg hook（{file}）。',
        commitMsgHookWouldUpdate: '将会更新 git commit-msg hook（{file}）。',
        commitMsgHookDisabled: 'git commit-msg hook：已关闭（这个项目选择不装）。要重新开启请执行 `uds update --git-hooks`。',
        commitMsgHookRemoved: '✓ 已移除 UDS 先前安装的 git commit-msg hook（{file}）；这个项目的 git hook 已关闭。',
        commitMsgHookWouldRemove: '将会移除 UDS 安装的 git commit-msg hook（{file}）。',
        commitMsgHookKeptDisabled: '⚠ git hook 已关闭，但 {file} 不是 UDS 写入的原样，所以没有动它。',
        commitMsgHookYieldedExisting: '⚠ 没有安装 git commit-msg 检查：{file} 已存在而且不是 UDS 的，所以原样保留。要使用 UDS 的检查，请自行在里面加上这一行：universal-dev-standards check --commit-msg "$1"（本项目或 PATH 上需要已安装 UDS CLI）。',
        commitMsgHookYieldedEdited: '⚠ git commit-msg 检查维持原样：{file} 带有 UDS 标记，但在 UDS 写入之后被改过。要换成最新版，请删除该文件后执行 `uds update`。',
        commitMsgHookYieldedHooksPath: '⚠ 没有安装 git commit-msg 检查：git core.hooksPath 设为“{path}”，那不是 UDS 管理的目录。要使用 UDS 的检查，请自行在那里的 commit-msg hook 加上这一行：universal-dev-standards check --commit-msg "$1"（本项目或 PATH 上需要已安装 UDS CLI）。',
        commitMsgHookNoGit: '略过 git commit-msg 检查：这个文件夹不是 git 仓库。`git init` 之后请执行 `uds update --git-hooks`。',
        commitMsgHookUnknownDir: '⚠ 略过 git commit-msg 检查：无法得知 git 在哪里找 hook（git 是否已安装？）。',
        commitMsgHookError: '✗ 无法写入 git commit-msg hook（{file}）：{error}',
        commitMsgStatusActive: '✓ [commit-msg] git hook 运作中（{file}）：格式不合的提交信息会被拦下。',
        commitMsgStatusDisabled: '· [commit-msg] git hook 已关闭：这个项目选择不装（--no-git-hooks）。要重新开启请执行 `uds update --git-hooks`。',
        commitMsgStatusYielded: '⚠ [commit-msg] {file} 不是 UDS 的，也没有执行 UDS 检查，所以这里 UDS 不检查提交信息。请自行在里面加上这一行：universal-dev-standards check --commit-msg "$1"',
        commitMsgStatusNotInstalled: '⚠ [commit-msg] 这份 clone 没有 git commit-msg hook（git hook 是每份 clone 各自一份），所以提交信息没有被检查。开启请执行 `uds update --git-hooks`（作用：提交信息不是 <type>(<scope>): <subject> 就拦下提交），或执行 `uds update --dismiss-hint commit-msg-hook` 不再提醒。',
        commitMsgStatusNotInstalledDismissed: '· [commit-msg] 这份 clone 没有 git commit-msg hook，提交信息没有被检查（你已选择不再提示）。',
        commitMsgStatusNotInstalledHooksPath: '⚠ [commit-msg] git core.hooksPath 是“{path}”，而那里没有任何 commit-msg hook 执行 UDS 检查，所以提交信息没有被检查。请自行在那里的 commit-msg hook 加上这一行：universal-dev-standards check --commit-msg "$1"',
        localePackMissingTitle: '这份 UDS 里没有 {locale} 的技能文本，所以技能装的是英文版。',
        localePackMissingLines: [
          '繁体与简体中文文本都放在 UDS 的 npm 包内（locales/ 文件夹），所以这不是网络问题：这份 UDS 不完整或已损坏。',
          '要获取 {locale} 文本，请重新安装 UDS（npm install -g universal-dev-standards），再执行：uds update --apply --skills --locale {localeLower}'
        ],
        notInitialized: '✗ 此项目尚未初始化标准。',
        runInit: '执行 `uds init` 进行初始化。',
        couldNotReadManifest: '✗ 无法读取 manifest 文件。',
        newerThanThisUds: '— 比这个 uds 内置的 v{cli} 新；该升级的是 uds，不是项目',
        upgradeUdsHint: '请先升级 uds（npm i -g universal-dev-standards；beta 项目用 @beta）；用这个 uds 执行 `uds update` 会盖掉较新的文件。',
        downgradeRefused: '没有写入任何东西：这个项目由 UDS {project} 安装，而你的 uds 是 {cli}（较旧）。',
        downgradeWhy: '用较旧的 uds 写入，会把较旧的标准、Skills 与记录盖在较新的上面。',
        downgradeFix: '请升级 uds：npm i -g universal-dev-standards@{project}   （或单次执行：npx universal-dev-standards@{project} {command}）',
        downgradeOverride: '若确定要回到较旧的版本，请加上 --allow-downgrade。',
        downgradePlanWarning: '这个项目由 UDS {project} 安装，而你的 uds 是 {cli}（较旧）。下面的计划是较旧的 uds 会做的事；--apply（以及其他会写入的用法）会拒绝执行，除非你升级 uds 或加上 --allow-downgrade。',
        downgradeRollbackNote: '这个项目由 UDS {project} 安装，而你的 uds 是 {cli}（较旧）。--rollback 按你的要求还原你选的备份。下次更新前请先升级 uds。',
        downgradeAllowed: '已开启 --allow-downgrade：这个项目由 UDS {project} 安装；你较旧的 uds {cli} 会写在它上面，并把版本记录成 {cli}。',
        downgradeCheckBehind: '你的 uds（{cli}）比这个项目使用的版本（{project}）旧。执行 `uds update` 之前请先升级 uds（npm i -g universal-dev-standards@{project}）；较旧的 uds 会盖掉较新的文件。',
        version: '版本',
        level: '等级',
        format: '格式',
        contentMode: '内容模式',
        aiTools: 'AI 工具',
        skills: 'Skills',
        methodology: '方法论',
        none: '无',
        yes: '是',
        no: '否',
        cancelled: '已取消',
        total: '总计',
        success: '成功',
        error: '错误',
        warning: '警告',
        tip: '提示'
      },

      // list command
      list: {
        title: '通用开发标准',
        errorLevelRange: '错误：等级必须是 1、2 或 3',
        showingLevel: '显示等级',
        errorUnknownCategory: '错误：未知类别',
        validCategories: '有效类别：',
        category: '类别',
        appliesTo: '适用于',
        totalSummary: '项标准',
        withSkills: '含 Skills',
        referenceOnly: '仅参考',
        runInitHint: '执行 `uds init` 在项目中采用标准。',
        seeGuide: '参阅：https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md'
      },

      // init command
      init: {
        title: '通用开发标准 - 初始化',
        alreadyInitialized: '⚠ 此项目已初始化标准。',
        useUpdateOrDelete: '使用 `uds update` 更新，或删除 .standards/ 重新初始化。',
        useUpdateWithHooks: '要为这个项目补装执行关卡（含 UDS 在你初始化之后才支持的工具），请执行 `uds update --with-hooks`。',
        // Detection
        detectingProject: '正在检测项目特性...',
        analysisComplete: '项目分析完成',
        userFlowInstalled: '检测到界面或用户流程（{signals}）：安装 release-readiness-gate',
        userFlowNotInstalled: '没有检测到界面或多步骤用户流程：不安装 release-readiness-gate（需要时用 `uds update --apply --add-standard release-readiness-gate` 加入）',
        agentsMdLeftAlone: 'AGENTS.md 保持原样（--no-agents-md）：UDS 不在里面写任何指示，只读这个文件的工具不会拿到。',
        languages: '编程语言',
        frameworks: '框架',
        aiTools: 'AI 工具',
        // Skills status
        skillsStatus: 'Skills 状态：',
        projectLevel: '项目级别',
        userLevel: '用户级别',
        notInstalled: '未安装',
        noSkillsDetected: '未检测到 Skills 安装',
        skillsVersionUnknown: '未知',
        skillsMarketplaceInstalled: 'Marketplace',
        // No AI tools selected - exit
        noAiToolsSelected: '未选择任何 AI 工具。',
        noAiToolsExplanation: '  UDS 为 AI 编程助手提供开发标准。',
        noAiToolsExplanation2: '  没有选择 AI 工具，就没有需要安装的内容。',
        // Integration
        integrationConfig: '集成配置：',
        sharedRuleConfig: '所有选中的工具将共享相同的规则配置。',
        // Config summary
        configSummary: '配置摘要：',
        standardsScope: '标准范围',
        standardsScopeLean: '精简（Skills 处理其余）',
        standardsScopeComplete: '完整',
        contentModeLabel: '内容模式',
        contentModeIndex: '标准（推荐）',
        contentModeMinimal: '最小（仅核心）',
        displayLanguageLabel: '显示语言',
        integrations: '集成配置文件',
        skillsLabel: 'Skills',
        skillsMarketplace: 'Plugin Marketplace（由 Claude Code 管理）',
        skillsFromPluginTitle: '技能：由 Claude Code 插件提供（这个项目没有写入任何技能文件）。',
        installErrorsAffectedAll: '→ 影响 {count} 个文件：{names}',
        installErrorsAffectedFirst: '→ 影响 {count} 个文件，前 {shown} 个：{names}',
        skillsSkippedTitle: '技能：不会把任何技能装进这个项目。',
        skillsFromPluginLines: [
          '在 Claude Code 安装插件：/plugin marketplace add AsiaOstrich/universal-dev-standards，再执行 /plugin install universal-dev-standards@asia-ostrich',
          '插件只支持 Claude Code，只加载英文技能文本，只跟正式版，项目内不放文件。',
          '想改成把技能装进这个项目（多种 AI 工具、有中文文本）：uds config --type skills --ai-tool claude-code --skills-location project --yes'
        ],
        skillsInstallTo: '安装/更新到 {location}',
        skillsUsingExisting: '使用现有（{location}）',
        skillsInstalledToCount: '已安装到 {count} 个位置',
        commandsLabel: '斜杠命令',
        commandsInstalledToCount: '已安装到 {count} 个位置',
        integrationConfigLabel: '集成配置',
        ruleCategoriesLabel: '规则类别',
        gitWorkflow: 'Git 工作流',
        releaseMode: '发布模式',
        mergeStrategy: '合并策略',
        outputLanguage: '产出语言',
        testLevels: '测试级别',
        // Prompts
        proceedInstall: '继续安装？',
        installCancelled: '安装已取消。',
        // Spinners
        copyingStandards: '正在复制标准...',
        copiedStandards: '已复制 {count} 个标准文件',
        copyingExtensions: '正在复制扩展...',
        copiedExtensions: '已复制 {count} 个扩展文件',
        generatingIntegrations: '正在生成集成文件...',
        generatedIntegrations: '已生成 {count} 个集成文件',
        generatingClaudeMd: '正在生成 CLAUDE.md...',
        generatedClaudeMd: '已生成 CLAUDE.md',
        couldNotGenerateClaudeMd: '无法生成 CLAUDE.md',
        generatingAgentsMd: '正在生成 AGENTS.md（通用摘要）...',
        generatedAgentsMd: '已生成 AGENTS.md（通用摘要）',
        couldNotGenerateAgentsMd: '无法生成 AGENTS.md',
        installingSkills: '正在安装 Claude Code Skills...',
        skillsNoUserPath: '没有用户级别的 skills 文件夹（只有项目级别）— 没有为它安装用户级别的 skills；要装进这个项目，请改用 --skills-location project 再执行一次',
        installedSkills: '已安装 {count} 个 Skills 到 {locations}',
        installedSkillsWithErrors: '已安装 {count} 个 Skills，有 {errors} 个错误',
        // P1-CLI-1：locale fallback 摘要（安装结束后显示，列出没有对应语种变体而退回英文来源的 skill）
        localeFallbackTitle: 'Locale fallback：{count} 个 skill 因为没有 {locale} 变体而退回英文版本：',
        localeFallbackHint: '完整覆盖率请参阅 locales/COVERAGE.md。',
        // Success
        initializedSuccess: '✓ 标准初始化成功！',
        filesCopied: '已复制 {count} 个文件到项目',
        skillsUsingMarketplace: 'Skills：使用 Plugin Marketplace 安装',
        skillsInstalledTo: '已安装 {count} 个 Skills 到 {locations}',
        manifestCreated: 'Manifest 已创建于 .standards/manifest.json',
        errorsOccurred: '⚠ 发生 {count} 个错误：',
        // Next steps
        nextSteps: '后续步骤：',
        reviewDirectory: '1. 查看 .standards/ 目录',
        addToVcs: '2. 将 .standards/ 添加到版本控制',
        restartAgent: '3. 重启 {tools} 以加载新 Skills',
        runCheck: '执行 `uds check` 验证采用状态'
      },

      // deps command (XSPEC-456 R6)
      deps: {
        notApplicableNoPackageJson: '不适用：没有 package.json，未检查任何东西',
        notApplicableNoRuntimeDeps: '不适用：这个包没有声明运行时依赖，未检查任何东西'
      },

      // skills command
      // `uds quickstart`（issue #344）。以 `uds ` 开头的步骤命令放在 commands/quickstart.js，不翻译；
      // 有 `comment` 的步骤是用 shell 注释写法呈现的指引，要翻译。
      quickstart: {
        title: 'UDS 快速上手指南',
        intro: '选择一个流程，查看建议的命令：',
        prompt: '你想按哪个流程进行？',
        notATerminal: '这里无法回答问题（不是终端），所以列出全部流程。',
        tipAll: '提示：在终端中运行“uds quickstart”可只挑选一个流程。',
        tipOne: '提示：按顺序运行每个命令。随时运行“uds quickstart”可再看到这份指南。',
        workflows: {
          microSpec: {
            name: '快速规格 → 实现（微规格）',
            description: '简单功能或修正用的轻量规格',
            steps: [
              { desc: '由需求描述创建微规格' },
              { desc: '确认规格，准备实现' },
              { comment: '在编辑器中实现', desc: '按照规格编写代码' },
              { desc: '归档已完成的规格' }
            ]
          },
          fullSdd: {
            name: '完整 SDD 规格流程（加强版）',
            description: '复杂功能适用的完整规格驱动开发',
            steps: [
              { comment: '使用 /sdd 技能', desc: '含评审的完整规格生命周期（见 `uds spec --help`）' },
              { desc: '创建规格并指定范围' },
              { desc: '评审后确认规格' },
              { comment: '用 /derive → /tdd 实现', desc: '使用正向推导与 TDD' }
            ]
          },
          tdd: {
            name: '测试驱动开发（TDD）',
            description: '红灯、绿灯、重构的循环',
            steps: [
              { comment: '用 /tdd 技能带着做 TDD', desc: '在 AI 助手中走完红灯、绿灯、重构' },
              { comment: '写一个会失败的测试（红灯）', desc: '定义预期行为' },
              { comment: '让测试通过（绿灯）', desc: '最小实现' },
              { comment: '改善代码（重构）', desc: '整理代码，同时不让测试失败' }
            ]
          },
          health: {
            name: '检查项目健康状态',
            description: '审计标准遵循度与规格质量',
            steps: [
              { desc: '检查标准文件完整性' },
              { desc: '对正本与各语言版本运行 i18n lint 规则' },
              { desc: '深入的健康诊断' }
            ]
          }
        }
      },

      // 提交前“改了代码却没改测试”的检查（utils/test-change-check.js，XSPEC-444 R2），issue #344。
      commitOutput: {
        head: 'UDS 检查这次提交。标准 {version}，{files} 个文件和安装时相同。完整报告：执行 `uds check`',
        notices: '和项目有关，不是这次提交造成的（详情执行 `uds check`）：',
        andMore: '……还有 {count} 项',
        moreFiles: '{files} 等，另有 {count} 个',
        warningsHead: '⚠ 这次提交的警告：{count} 项',
        item: '[{check}] {where}：{what} → {fix}',
        verdictWithWarnings: '⚠ 标准文件完整，但有 {count} 项警告（列在上方），没有拦下提交。',
        codeWithoutTest: '改了代码，没有改测试',
        fixCodeWithoutTest: '补一个没有这次改动就会失败的测试，或在 {file} 的 "exempt" 写下理由',
        unknownType: 'UDS 无法判断这是不是代码',
        fixUnknownType: '在 {file} 写明这种文件（"sourceExtensions" 或 "nonCodeExtensions"）',
        fixPolicy: '更正这项设置',
        notChecked: '没检查成（{why}）',
        fixGit: '先排除 git 的错误，把改动暂存后执行 `uds check`',
        fixHistory: '取得完整的提交历史，再执行 `uds check`',
        fixScanner: '执行 `node {rel}` 看错误内容',
        fixFinding: '修正它，或写下这样做的理由',
        foundByScanner: '扫描程序发现的问题',
        rules: {
          tautology: { what: '这个测试永远不会失败', fix: '拿代码真正返回的值和预期的值比较' },
          'no-assertion': { what: '这个测试没有检查任何东西', fix: '对结果加上断言' },
          'all-skipped': { what: '这个文件的测试全部被跳过', fix: '把测试打开，或删掉文件并在提交信息说明原因' },
          'empty-function': { what: '这个函数是空的', fix: '写完它，或移除' },
          'not-implemented': { what: '这里只写了“尚未实现”', fix: '写完它，或移除' },
          'stub-marker': { what: '代码里留着占位标记', fix: '写完后删掉标记' }
        },
        fixLoosened: '把检查改回来；如果是检查本身错了，记在 {file} 并请别人批准',
        fixLoosenedOnRecord: '请作者以外的人在 pull request 批准',
        fixRequests: '修正这个文件，让它可以读取',
        notLookedInto: 'UDS 没有检查这里有没有放宽检查',
        fixNotLookedInto: '请自己和上一版比对',
        fixRead: '让这个文件夹可以读取',
        fixRecord: '把内容补上'
      },

      testChange: {
        couldNotRead: '⚠ [test-change] 无法读取暂存的变更（{error}）；“有代码变更却没有测试”的检查未运行。',
        blockedHead: '✗ [test-change] 已拦下：这个提交修改了 {count} 个代码文件，却没有动到任何测试文件（XSPEC-444 R2，模式 "block"）。',
        warnHead: '⚠ [test-change] 这个提交修改了 {count} 个代码文件，却没有动到任何测试文件（XSPEC-444 R2）。仅为警告，不会拦下提交。',
        listHeader: '修改了代码、却没有对应测试变更的文件：',
        andMore: '... 另外还有 {count} 个',
        needsTest: '行为有变就需要一个“少了这个修改就会失败”的测试。不是行为变更（生成的代码、带有编辑的改名）吗？',
        recordExemption: '把豁免与理由记在 {file}：  "exempt": [{ "pattern": "<glob>", "reason": "<原因>" }]',
        makeBlock: '要让它改为拦下提交：在 {file} 设置 "mode": "block"。',
        unclassifiedHead: '⚠ [test-change] 有 {count} 个变更的文件是 UDS 不认识的类型，因此无法判断它们是不是代码（不会当作没问题，也不会拦下提交）：',
        unclassifiedHow: '请在 {file} 说明它们是什么："sourceExtensions": ["<扩展名>"]（代码）或 "nonCodeExtensions": ["<扩展名>"]（非代码）；测试文件用 "testPatterns"。',
        exemptHead: 'ℹ [test-change] 这些文件免除测试要求，理由已记录：',
        pureRename: '纯改名，来自 {oldPath}（内容未变）',
        policyExemption: '策略豁免 "{pattern}"：{reason}',
        udsOwn: 'ℹ [test-change] 不列入：{count} 个由 UDS 安装、之后没有人改过的脚本。'
      },

      layerInstall: {
        title: '各层检查：',
        skipped: '依你的选择不设置',
        willUse: '`uds check` 会运行你自己的 {tools}，对新问题提出警告；不改任何文件',
        willAddEslint: '用 `{command}` 加入 ESLint，并写入 {file}；`uds check` 会对新问题提出警告，不会拦下提交',
        willAddRuff: '为你已有的 Ruff 写入 {file}；`uds check` 会对新问题提出警告，不会拦下提交',
        keepsOther: '你已经有 {tools}，UDS 维持原状，不加任何东西',
        pnp: 'Yarn Plug\'n\'Play 没有 node_modules，`uds check` 找不到 ESLint；请设置 `nodeLinker: node-modules`，或自己运行 ESLint',
        noRuff: '找不到 Ruff；请用项目惯用的方式安装（例如 `uv add --dev ruff`、`poetry add --group dev ruff` 或 `pip install ruff`），再运行 `uds update --layers`',
        noLanguage: '没有要设置的：这个文件夹不是 Node 或 Python 项目',
        notOffered: '7.3 尚未提供，不会设置任何东西',
        howToSkip: '不要设置：`uds init --no-layer 2`。之后要关闭：`uds config set layers.2 off`。',
        question: 'UDS 要设置哪几层检查？',
        layerTwoName: '2 静态分析',
        adding: '正在加入 ESLint：{command}',
        added: '已加入 ESLint，并写入 {file}',
        failed: '{tool} 没装成：{why}',
        tryAgain: '项目文件里没有留下半套设置。要再试一次：uds update --layers',
        badLayer: '--no-layer 只能是 1 到 5 的数字。没有任何变更。',
        wasTurnedOff: '这个项目关闭了第 2 层。请先打开：uds config set layers.2 on',
        packageStays: '{name}（UDS 加入的开发依赖包；保留，没有别的地方用到时请自己移除）'
      },

      skillListing: {
        tooLong: '你装了 {skills} 个技能，说明合计 {characters} 个字符，和 Claude Code 自己的技能放不下，说明的结尾可能被剪掉。',
        whatToDo: [
          '模型挑技能时看到的线索会变少；你自己输入 /名称 仍然可以运行。',
          '要腾出空间：删掉用不到的技能文件夹，或在 .claude/settings.json 加上 "skillListingBudgetFraction": 0.02（每个会话会多用一些上下文）。',
          '这是以 100 万 token 的上下文估算；只有 20 万时，可能只剩名称，要设到 0.05。在 Claude Code 运行 `/doctor` 可看实际数字。'
        ],
        smallWindow: '只有你用的模型上下文是 20 万 token 时才适用：{skills} 个技能的说明放不下，会被剪短或只剩名称。100 万 token 放得下，不用处理。',
        smallWindowWhatToDo: '要完整列出：在 .claude/settings.json 加上 "skillListingBudgetFraction": 0.05（每个会话会多用一些上下文），或删掉用不到的技能文件夹。'
      },

      ruleEnforcement: {
        question: '提交时，CLAUDE.md、AGENTS.md 等 AI 规则文件添加的规则没写“怎么强制”，要不要拦下？',
        badValue: 'ruleEnforcement 只能是 on 或 off。没有任何变更。',
        turnedOn: 'AI 规则文件添加的规则没写怎么强制，之后提交会被拦下。要关闭：uds config set ruleEnforcement off',
        turnedOff: '不再检查 AI 规则文件添加的规则。',
        found: '有 {count} 条新规则没写清楚怎么强制。这次提交会被拦下。',
        clean: 'AI 规则文件里添加的规则都写了怎么强制',
        stale: '有 {count} 条旧规则该再看一次。仅警告，不会拦下任何东西。',
        notChecked: '没检查成（{why}）',
        noCommitYet: '还没有更早的提交可以比对',
        fixFirstCommit: '不用处理：从第二次提交开始检查',
        fixSettings: '修好 .uds/config.json，再执行 `uds check`',
        fixStale: '再看一次这条规则：删掉、写明哪个程序在查，或改成新的复查日',
        fix: [
          '先想这条能不能删掉；不能删，能不能用程序拦；做不到才写成文字。加上其中一种：',
          '强制方式：程序（文件路径）',
          '强制方式：做不到（理由；复查日 YYYY-MM-DD）',
          '不是规则？在那一项加上 <!-- not-a-rule -->'
        ],
        why: {
          missing: '没写怎么强制',
          noPath: '没写是哪个程序文件',
          outside: '{path} 不是项目里的路径',
          noFile: '{path} 不存在',
          noReason: '没写为什么不能用程序查',
          noDate: '没写复查日（YYYY-MM-DD）',
          due: '复查日 {date} 已经过了',
          unreadable: '强制方式要写“程序（…）”或“做不到（…）”'
        }
      },

      commentRule: {
        badValue: 'commentRule 只能是 on 或 off。没有任何变更。',
        turnedOn: '`uds check` 之后会对添加的注释提出警告，不会拦下提交。要关闭：uds config set commentRule off',
        turnedOff: '`uds check` 不再对添加的注释提出警告。',
        found: '这次改动添加了 {count} 则注释。仅警告，不会拦下任何东西。',
        inFile: '添加 {count} 则注释',
        clean: 'JavaScript、TypeScript、Python 文件没有添加注释',
        notChecked: '没检查成（{why}）',
        fix: '改名或拆开代码，让代码自己说明；只有代码看不出的原因才留注释'
      },

      layerTwo: {
        notSet: '尚未设置',
        badValue: '{key} 只能是 on 或 off。没有任何变更。',
        turnedOff: '第 {layer} 层已关闭。UDS 不会为它运行任何东西，更新也不会把它打开。要打开：uds config set {key} on',
        turnedOn: '第 2 层已打开：`uds check`（每次提交前也会跑）会运行这个项目的 ESLint 与 Ruff，对新问题提出警告，不会拦下提交。要关闭：uds config set layers.2 off',
        nothingToRun: '第 {layer} 层不再是关闭，但 UDS 还没有这一层的检查，所以不会运行任何东西。',
        notChecked: '没检查成：{tool}（{why}）',
        eslintNotInstalled: '这里有 ESLint 的设置，但没有安装 ESLint',
        ruffNotInstalled: '这里有 Ruff 的设置，但在 .venv、venv 与 PATH 都找不到 Ruff',
        noTool: '这个项目找不到 ESLint 或 Ruff 的设置',
        fixNoTool: '设置 ESLint 或 Ruff，或关闭这项检查：uds config set layers.2 off',
        fixTool: '先让 {tool} 自己能运行，再运行 `uds check`',
        fixBaseline: '从 git 还原这个文件，或删掉后运行 `uds check` 重新记录',
        noRecord: '还没记下原本就有的问题，分不出哪些是新的',
        fixNoRecord: '运行一次 `uds check`，并提交 .uds/layer-2-baseline.json',
        recorded: '{tool}：原有的 {count} 个问题已记在 {file}，请提交这个文件。之后只列新问题。',
        shrunk: '{tool}：{count} 个旧问题已经不在，已从记录移除（{file}）。',
        clean: '{tool}：没有新问题（另有 {old} 个旧问题）',
        nothingStaged: '{tool}：没有测量（暂存区没有它会看的文件）',
        found: '{tool} 发现 {count} 个新问题。仅警告，不会拦下任何东西。',
        older: '另有 {count} 个旧问题，没有列出。',
        fixOther: '修正根本原因，不要为了过关而关掉规则',
        fixes: {
          'syntax-error': '修正这里的语法；文件解析成功之前，其他问题都查不到',
          'no-undef': '导入或声明这个名称，或更正拼写',
          'no-unused-vars': '用到它或移除它；如果本来该用到，漏用才是真正的错',
          'no-unreachable': '移除 return 或 throw 之后的代码，或移到该运行的位置',
          'no-dupe-keys': '只留一个键；重复时后面的会默默盖掉前面的',
          'no-dupe-else-if': '这个分支永远不会运行；更正条件或移除',
          'no-constant-condition': '这个条件永远不变；换成原本要写的条件，或移除分支',
          'no-empty': '处理这个情况，或用注释说明为什么不用处理',
          'no-fallthrough': '加上 break 或 return；刻意往下运行时加注释 "falls through"',
          'no-self-assign': '其中一边的名称写错了；更正或移除这一行',
          'no-cond-assign': '要比较就用 ===；真的要赋值，就移到条件之前',
          'no-const-assign': '改用新的变量，或用 let 声明',
          'no-redeclare': '替其中一个改名，或直接用第一个',
          'use-isnan': '改用 Number.isNaN(value)；没有任何值等于 NaN',
          'valid-typeof': '更正类型名称；typeof 不会返回这个值',
          'no-unsafe-finally': '把 return 或 throw 移出 finally；放在那里会盖掉真正的错误',
          F401: '移除这个导入，或用到它',
          F811: '替其中一个改名或移除；后面的会取代前面的',
          F821: '导入或定义这个名称，或更正拼写',
          F841: '用到这个值，或不要保存它',
          E711: '改用 "is None" 或 "is not None"',
          E712: '直接用这个值当条件',
          E722: '写明预期的例外；空的 except 连 Ctrl-C 都会拦下',
          F541: '移除 f，或补上原本要放的值',
          F632: '和字面量比较要用 ==',
          E741: '换一个不会被看成 1 或 0 的名称'
        }
      },

      layers: {
        title: '七层检查盘点（只读文件，没有执行项目的任何工具）',
        names: ['代码形状', '静态分析', '测试', '形式化证明', '运行期', '反馈回路', '规则与技能'],
        states: { running: '有', idle: '装了但没在跑', missing: '没找到', 'cannot-tell': '量不到', found: '找到', cancelled: '用户取消' },
        turnOn: '要让 `uds check` 在每次提交前运行它们、只列新问题：uds config set layers.2 on',
        optional: '没找到（选用，不算缺）',
        runBy: '由 {where} 执行',
        reasons: {
          unread: 'UDS 读不到这里会跑什么：{what}（{where}）',
          'only-if-installed': '{what} 只在装了它的电脑上才会跑（{where}）',
          language: 'UDS 只认得 Node 与 Python 项目的工具；这个项目是 {what}',
          runtime: '功能开关、重放与回滚从文件看不出来'
        },
        notLookedAt: '没有看：{what}（UDS 只认得 Node 与 Python 项目的工具）。',
        andMore: '... 另外还有 {count} 个'
      },

      loosenedChecks: {
        head: '[loosened-checks] 这次变更放宽了 {count} 处检查；其中 {open} 处没有作者以外的人批准。',
        headLocal: '[loosened-checks] 这个提交放宽了 {count} 处检查。仅为提醒，不会拦下提交。',
        headSettings: '[loosened-checks] 这次变更有 {count} 处语法、格式或类型检查的配置改了，看不出是放宽还是收紧；其中 {open} 处没有作者以外的人批准。',
        headSettingsLocal: '[loosened-checks] 这个提交有 {count} 处语法、格式或类型检查的配置改了，看不出是放宽还是收紧。仅为提醒，不会拦下提交。',
        none: '[loosened-checks] 与 {base} 比较，{count} 个变更的文件里没有检查被放宽。',
        noBase: '⚠ [loosened-checks] 没有比对：这份 clone 里没有基准提交 {base}。请获取完整历史（GitHub Actions：actions/checkout 设 "fetch-depth: 0"）。',
        couldNotLook: '⚠ [loosened-checks] 没有比对：{error}',
        notGitHub: '目前只能读取 GitHub PR 的批准',
        badRequests: '⚠ [loosened-checks] 无法读取 {file}（{error}）；里面的申请都不算数。',
        notLooked: '⚠ [loosened-checks] 有 {count} 个变更的测试文件没有看（其他语言、测试数据，或 UDS 读不懂的文件）：',
        andMore: '... 另外还有 {count} 个',
        before: '改前',
        after: '改后',
        nothing: '（无）',
        kinds: {
          'test-file-deleted': '测试文件被删除',
          'test-deleted': '测试被删除',
          'test-skipped': '测试不再按原来的方式运行',
          'test-only': '只运行这一个，其他的都跳过',
          'expectation-changed': '期望值被改',
          'assertion-deleted': '断言被删除',
          'snapshot-changed': '快照被改',
          'threshold-lowered': '阈值被调低',
          'config-changed': '测试配置被改',
          'command-changed': '运行检查的命令被改',
          'rule-turned-down': '规则被放宽',
          'ignored-more': '更多文件不受检查',
          'type-check-off': '类型检查被关掉',
          'settings-changed': '配置改了'
        },
        statusNoRequest: '→ 未批准：没有申请记录',
        statusLocal: '→ 已有申请记录；批准要在 PR 上读',
        statusUnknown: '→ 无法确认是否批准：{error}',
        statusApproved: '→ 已由 {by} 批准',
        why_none: '→ 未批准：有申请记录，还没有批准的审查',
        why_author: '→ 未批准：批准的人是这次变更的作者',
        why_stale: '→ 未批准：审查批准的是较早的提交，要重新批准',
        why_standing: '→ 未批准：批准的人不是项目成员或协作者',
        why_bot: '→ 未批准：批准的是机器人',
        howToRequest: '是检查本身写错吗？把下面这段加进 {file}，在 "spec" 填依据的需求。不是的话，把检查改回来。',
        whoApproves: '只有 PR 上由作者以外的人提交的审查批准才算数。写在文件里的“已批准”不算。',
        makeBlock: '要让它改为不通过：在 {file} 设置 "loosenedChecks": { "mode": "block" }。'
      },

      skills: {
        title: '通用开发标准 - 已安装的 Skills',
        noSkillsInstalled: '未安装任何通用开发标准 Skills。',
        legacyMarketplaceWarning: '⚠ 检测到旧版 marketplace。',
        legacyMarketplaceHint: '建议升级到 Plugin Marketplace 获得自动更新。',
        totalUniqueSkills: '唯一 Skills 总数',
        // Issue #344：每个安装区块的标签。
        levelUser: '用户层级',
        levelProject: '项目层级',
        pluginMarketplace: 'Plugin Marketplace',
        pluginMarketplaceLegacy: 'Plugin Marketplace（旧版）',
        agentAtLevel: '{agent}（{level}）',
        levelNames: { project: '项目层级', user: '用户层级' },
        pathLabel: '路径',
        skillsHeading: 'Skills（{count} 个）：',
        unknownVersion: '未知',
        optionalNotInstalled: '可选，需要时才安装：{names}。要加一个请运行：uds update --add-skill <name>',
        skillFilesTracked: '`uds check` 跟踪这些技能的 {files} 个技能文件（它计的是所有工具的文件数，不是技能数）。',
        // XSPEC-462 R1：两种装法并列，各自写明限制。
        installPaths: {
          title: '安装 UDS 技能的两种方式',
          projectTitle: '装进项目（主要路径）',
          projectCommands: [
            'uds init --skills-location project   （新项目）',
            'uds update --apply --skills          （已设置过的项目）'
          ],
          projectPoints: [
            '支持多种 AI 工具：Claude Code、OpenCode、Cursor、Codex、Copilot、Windsurf 等。',
            '有繁体中文与简体中文的技能文本（缺失的会警告并退回英文）。',
            '跟随你安装的 UDS 版本，包含测试版。',
            '由你自己更新：升级 UDS 后再运行一次同一个指令。'
          ],
          pluginTitle: 'Claude Code 插件市场（替代方式，有限制）',
          pluginPoints: [
            '只支持 Claude Code。',
            '只有英文技能文本：插件设置没有语言选项。',
            '只跟正式版：UDS 的测试版不会有测试版技能。',
            '项目内不放文件，所以 `uds check` 无法逐文件比对。'
          ],
          bothNote: '两种都装，Claude Code 会把每个技能列出两次（例如 /commit 与 /universal-dev-standards:commit）。请择一；`uds check` 发现两者并存时会警告。'
        }
      },

      // check command
      check: {
        errorExitGate: {
          missing: '  ⚠ [error-exit] 没有错误信息单一出口检查（scripts/check-error-exit.mjs）。',
          why1: '    这道闸门防的是「每个调用端各自把错误响应拼成给人看的字符串」——',
          why2: '    第一处是实现，第二处开始就会各写各的，而界面上只剩一句 Bad Request。',
          howTo: '    要装的话：`uds update` 会显示内容并征求同意后写入。',
        },
        title: '通用开发标准 - 检查',
        // 原本没有消息键、每种语言都打印英文的段落标题（dev-platform #302）
        agentsMdSyncCheck: 'AGENTS.md 标准同步',
        skillsIntegrityCheck: 'Skills 文件完整性',
        integrationBlocksCheck: '集成文件 UDS 区块完整性',
        totalStandards: '共 {count} 份标准',
        // Basic status
        standardsInitialized: '✓ 标准已初始化',
        adoptionStatus: '采用状态：',
        installed: '已安装',
        // Update info
        updateTarget: '更新目标版本（`uds update` 会装的版本；由这个 uds 内置）：{target}',
        updateAvailable: '⚠ 你安装的标准落后更新目标版本：{current} → {latest}',
        runUpdate: '执行 `uds update`，把标准、Skills 与 Commands 更新到 {target}',
        // File integrity
        fileIntegrity: '文件完整性：',
        hashNotAvailable: 'ℹ 哈希信息不可用（旧版 manifest）。',
        checkingExistence: '仅检查文件存在性...',
        unchanged: '未更改',
        modified: '已修改',
        missing: '缺失',
        retired: 'UDS 已不再发布',
        retiredHeader: '有 {count} 个被追踪的文件不见了，原因是 UDS 已不再发布。那是迁移完成的样子，不是故障：',
        retiredHint: '执行 `uds update` 清掉它们在 manifest 的记录。`--restore` 救不回来——上游已经没有来源。',
        existsNoHash: '存在，无哈希',
        summary: '摘要：{unchanged} 未更改，{modified} 已修改，{missing} 缺失',
        // Actions available
        actionsAvailable: '可用操作：',
        restoreOption: '• 执行 `uds check --restore` 恢复所有已修改/缺失文件',
        diffOption: '• 执行 `uds check --diff` 查看更改',
        interactiveOption: '• 执行 `uds check` 逐文件决策（默认为交互模式）',
        // Interactive mode
        interactiveMode: '交互模式：',
        filesNeedAttention: '{count} 个文件需要关注。',
        modifiedLabel: '已修改',
        missingLabel: '缺失',
        actionPrompt: '您想要做什么？',
        actionView: '查看    - 查看当前和原始文件之间的差异',
        actionRestore: '恢复   - 恢复到原始版本',
        actionKeep: '保留    - 保留当前版本（更新 manifest 中的哈希）',
        actionSkip: '跳过    - 暂时跳过此文件',
        actionRestoreMissing: '恢复   - 下载并恢复文件',
        actionRemove: '移除    - 从 manifest 中移除（不再跟踪）',
        followUpPrompt: '您现在想要做什么？',
        keepingCurrent: '✓ 保留当前版本。哈希已更新。',
        removedFromManifest: '✓ 已从 manifest 中移除。',
        skipped: '已跳过。',
        manifestUpdated: '✓ Manifest 已更新。',
        // Restore
        restoringFiles: '正在恢复文件...',
        restoredCount: '✓ 已恢复 {count} 个文件',
        restoreFailedCount: '✗ 恢复 {count} 个文件失败',
        manifestUpdatedShort: 'Manifest 已更新。',
        // File restore messages
        restored: '已恢复',
        restoreLeftAlone: '保持原样（--no-agents-md）',
        couldNotDetermineSource: '无法确定源',
        // Diff display
        couldNotReadFile: '无法读取当前文件。',
        couldNotDetermineSource2: '无法确定原始源路径。',
        // XSPEC-453 R1：原稿取自所装包内的文件，不下载。
        diffBaseline: '比对基准：已安装的 UDS 包内的原始文件（版本 {version}），不联网。要查看 UDS 之后改了什么，请执行 `uds update --plan`。',
        diffBaselineVersionDiffers: '注意：这些标准是从 UDS {installed} 安装的，但当前安装的包是 {version}。两个版本之间 UDS 自己改过的文件，即使你没动，也会在下方列为差异；`uds update --plan` 可列出这些。',
        diffNone: '没有被修改的文件，因此没有差异可显示。',
        noOriginalInPackage: '此版本的包没有 {file} 的原稿（预期是 UDS {version} 内的 {source}），因此无法比对。未下载任何内容；请重新安装或升级 universal-dev-standards。',
        couldNotReadOriginal: '无法读取 {file} 的包内原稿。',
        diffOriginal: '--- 原始',
        diffCurrent: '+++ 当前',
        diffTruncated: '...（差异已截断，显示前 20 处更改）',
        diffFor: '差异文件：{file}',
        // Migration
        migratingToHash: '迁移到基于哈希的完整性检查...',
        migratedCount: '✓ 已迁移 {count} 个文件到基于哈希的跟踪',
        manifestUpgraded: 'Manifest 版本已升级到 3.1.0',
        // Tip for migration
        tip: '提示：',
        migrateTip: '执行 `uds check --migrate` 启用基于哈希的完整性检查。',
        migrateTip2: '这将为所有现有文件计算哈希。',
        // Skills status
        skillsStatus: 'Skills 状态：',
        skillsViaMarketplace: '✓ Skills 通过 Plugin Marketplace 安装',
        skillsManaged: '由 Claude Code 插件系统管理',
        skillsNotFileBased: '注意：Marketplace skills 不是基于文件的',
        lastUpdated: '最后更新',
        skillsInstalled: '✓ Skills 已安装',
        skillsGlobal: '全局',
        skillsProject: '项目',
        compatible: '兼容',
        openCodeNote: '注意：OpenCode 自动检测 .claude/skills/',
        skillsMarkedNotFound: '⚠ Skills 标记为已安装但未找到',
        skillsNotInstalled: 'Skills 未安装（仅使用参考文档）',
        // Coverage
        coverageSummary: '覆盖率摘要：',
        levelRequires: '等级 {level} 需要 {count} 项标准：',
        withSkills: '{count} 项含 Skills（交互式 AI 协助）',
        referenceDocs: '{count} 项参考文档',
        yourCoverage: '您的覆盖率：',
        viaSkills: '{count} 项通过 Skills',
        viaDocs: '{count} 项通过复制文档',
        // AI tool integration
        aiToolIntegration: 'AI 工具集成状态：',
        fileNotFound: '文件未找到',
        couldNotRead: '无法读取文件',
        standardsIndexPresent: '标准索引存在',
        standardsIndexCount: '索引声明 {count} 条标准（与 manifest 一致）',
        standardsIndexCountMismatch: '索引声明 {declared} 条标准，manifest 实际有 {actual} 条',
        agentsMdUnresolvedEntries: 'manifest 有 {count} 个条目无法对应到已安装的标准，上面的数字没有计入：{list}',
        agentsMdUnresolvedFix: '它们是上游已移除或拼错的标准。`uds update` 不会清除它们：请从 .standards/manifest.json 的 "standards" 列表删除。',
        agentsMdRetiredEntries: 'manifest 仍列着 {count} 个已退役的标准，上面的数字没有计入：{list}',
        agentsMdRetiredFix: 'UDS 已不再提供它们。执行 `uds update --apply` 会把它们从 manifest 移除，并删除遗留的文件。',
        allSkillsIntact: '所有 Skills 文件完整',
        allCommandsIntact: '所有命令文件完整',
        allBlocksIntact: '所有 UDS 区块完整',
        filesCount: '{count} 个文件',
        linesCount: '{count} 行',
        skillsIntegritySummary: '{unchanged} 未变更，{modified} 已修改，{missing} 丢失',
        commandsIntegritySummary: '{unchanged} 未变更，{modified} 已修改，{missing} 丢失',
        blocksIntegritySummary: '{unchanged} 完整，{modified} 已修改，{missing} 丢失',
        canUseFallback: '可使用备用路径',
        commandsInstalled: '已安装',
        commandsIntegrityCheck: '命令文件完整性',
        exceedsLineLimit: '超过 150 行上限',
        missingInAgentsMd: '缺少',
        noAiToolsConfigured: '未配置任何 AI 工具',
        notInstalled: '未安装',
        path: '路径',
        runUpdateIntegrations: '执行 "uds check --restore" 或 "uds update --integrations-only" 以还原 UDS 内容',
        runUpdateToRestore: '执行 "uds update" 以还原',
        standardsOutOfSync: '标准未同步',
        standardsSynced: '标准已同步',
        standardsNothingToCompare: '未测量：这个项目没有可比对的 .ai.yaml 标准',
        standardsSyncedSkipped: '标准已同步，另有 manifest 条目未计入',
        trackedCommandInstallations: '已记录的命令安装',
        trackedInstallations: '已记录的安装',
        udsBlockModified: 'UDS 区块已被修改',
        udsMarkersRemoved: 'UDS 标记已被移除',
        userContentPreserved: 'UDS 区块以外的用户自定义内容会被保留',
        manifestMayBeCorrupted: '.standards/manifest.json 可能已损坏。',
        fullCoverageMissing: '[XSPEC-178] 找不到 full-coverage-testing.ai.yaml。',
        fullCoverageMissingFix: '执行 `uds update` 以安装完整覆盖测试标准。',
        stubMarkersFound: '[STUB] src/ 中有 {count} 个 STUB 标记。',
        stubMarkersFix: '必须在 UAT／正式环境部署前移除（XSPEC-178）。',
        gateNothingFound: '没有发现问题',
        gateNothingFoundStaged: '已暂存的文件中没有发现问题',
        gateNotMeasured: '未测量（没有这项扫描要看的文件）',
        gateNotMeasuredStaged: '未测量（已暂存的文件中没有这项扫描要看的文件）',
        gateBlocked: '已拦下：{rel} 发现 {count} 项问题（"block" 模式）。',
        gateWarned: '{rel} 发现 {count} 项问题——仅警告，不会拦下这次提交。',
        gateSeeAll: '……（执行 `node {rel}` 查看全部）',
        gateCouldNotJudgeBlocked: '已拦下：{rel} 无法判断（"block" 模式视为失败）：{why}',
        gateCouldNotJudge: '{rel} 无法判断——这不代表通过：{why}',
        gateNotInstalled: '尚未安装 {list}（full-coverage-testing 标准要求有它们）。`uds update` 会提供安装。',
        gateLineNoTestFiles: '找不到测试文件——没有量到任何东西',
        gateLineUnparsed: '{count} 个测试调用无法解析（括号不成对），未被判断',
        gateLineNotScanned: '未扫描 — {rest}',
        gateLineExempted: '{count} 个测试因带理由的 ANTI_FAKE_EXEMPT 注释而豁免（未判断）：',
        gateLineNoEmptyRule: '空函数扫描没有这些语言的规则：{list}（标记与「未实现」内容仍已搜索）',
        standardsReferenced: '已引用 {count}/{total} 项标准',
        missingStandardsList: '缺失：{list}',
        usingMinimalMode: '使用最小模式（无标准索引）',
        coreRulesEmbedded: '核心规则已嵌入',
        noAiToolFiles: '未配置 AI 工具集成文件。',
        toFixIntegration: '要修复集成问题：',
        runUpdateToSync: '• 执行 `uds update` 同步所有集成文件',
        runConfigureTools: '• 执行 `uds config --type ai_tools` 管理 AI 工具',
        // Reference sync
        refSyncStatus: '参考同步状态：',
        noRefsFound: '未找到标准引用',
        refsNotInManifest: 'manifest 中无引用：',
        standardsNotReferenced: '本文件中没有"Reference:"或"參考:"行提及的标准（可选）：',
        refsInSync: '{path}：引用已同步（{count} 个引用）',
        noIntegrationRefs: '未找到包含标准引用的集成文件。',
        runSyncRefs: '执行 `uds update --sync-refs` 修复引用问题。',
        runIntegrationsOnly: '执行 `uds update --integrations-only` 重新生成集成文件。',
        danglingRefs: '引用了磁盘上不存在的文件：',
        brokenMentions: '提到了本项目里不存在的路径：',
        brokenMentionsFix: '这些通常在 UDS 区块之外，是旧版安装留下的。UDS 不会改写不是它写的文字——请手动更正或删掉那一行。',
        danglingRefsFix: '执行 `uds update --integrations-only` 重新生成。',
        commandsUntracked: '{count} 个已安装的斜杠命令没有任何哈希覆盖——这些文件的完整性没有被检查',
        commandsUntrackedFix: '执行 `uds update --commands` 重新记录。',
        // CLI update
        checkingCliUpdates: '检查 CLI 更新...',
        couldNotCheckUpdates: 'ℹ 无法检查 CLI 更新（离线模式）',
        cliUpdateAvailable: 'CLI 更新可用：',
        newCliAvailable: 'ℹ 有新版 CLI：{latest}（这个 uds 是 {current}）。与上面的标准版本是两件事；升级 CLI 会让更新目标版本跟着改变。',
        currentCli: '当前 CLI',
        latestOnNpm: 'npm 最新版本',
        latestStable: '最新稳定版',
        runNpmUpdate: '执行：npm update -g universal-dev-standards（或 yarn global upgrade / pnpm update -g）',
        // Final status
        projectCompliant: '✓ 标准文件完整。UDS 不检查 AI 是否读过或照做',
        projectCompliantCommitMsgLeftAlone: '✓ 标准文件完整，但这份 clone 的提交信息不由 UDS 检查（见上方 [commit-msg]）。UDS 也不检查 AI 是否读过或照做',
        issuesDetected: '⚠ 检测到一些问题。详情请查看上文。',
        skillsIntegrityFix: '  上方列出的技能文件缺失或被改过：运行 `uds update --apply --skills` 重新安装。',
        // XSPEC-462 R2：项目层与 UDS 插件都装了。纯信息。
        skillsTwiceTitle: '⚠ UDS 技能装了两次：本项目（.claude/skills/）有 {count} 个，插件 {plugin} 也已安装。',
        skillsTwiceNames: 'Claude Code 执行插件技能是 /<插件名>:<技能名>，执行项目技能是 /<技能名>，所以每个技能会出现两次（例如 /commit 与 /universal-dev-standards:commit）。',
        skillsTwiceContext: '每个技能的名称与描述每回合都会放进上下文，重复装等于重复占用。',
        skillsTwiceChoose: '二选一：',
        skillsTwiceKeepProject: '留项目这份：在 Claude Code 执行 /plugin uninstall {plugin}',
        skillsTwiceKeepPlugin: '留插件：删掉 .claude/skills/ 下的 UDS 技能文件夹（`uds uninstall --skills-only` 会移除本项目所有工具的技能与命令）。',
        // XSPEC-465 R1：个人层技能与项目里装的 UDS 技能同名。纯信息。
        skillNameCollisionTitle: '⚠ 本项目装的 UDS 技能有 {count} 个与个人技能同名，Claude Code 会执行你的个人技能，而且不会报任何错：',
        skillNameCollisionItem: '{command}：你的 {personal} 盖掉了 UDS 技能 {uds}',
        skillNameCollisionEffect: '个人层的优先级高于项目层，所以这个名称下 UDS 技能永远不会被执行。',
        skillNameCollisionChoose: '二选一：',
        skillNameCollisionRename: '两个都留：把你的个人技能改名（文件夹名称，以及 SKILL.md 里的 `name:`）。',
        skillNameCollisionDrop: '只留你的：删掉 .claude/skills/ 下那个 UDS 技能文件夹（`uds uninstall --skills-only` 会移除本项目所有工具的技能与命令）。',
        skillNameCollisionLimits: '这项检查看不到组织以企业层下发的技能（优先级高于个人层），也看不到这次运行之后才新增的个人技能。没有警告不等于没有撞名；`uds check` 每次都会重查。',
        commandsIntegrityFix: '  上方列出的斜杠命令文件缺失或被改过：运行 `uds update --apply --commands` 重新安装。',
        commandsStaleRecordsIgnored: '  已忽略 {count} 条命令记录：它们描述的是 UDS 不发布的命令。',
        commandsElsewhereIgnored: '  已忽略 {count} 条命令记录：这些命令装在用户级（所有项目共用），本项目的检查不为它们背书。',
        skillsStaleRecordsIgnored: '  已忽略 {count} 条技能记录：它们描述的不是 UDS 安装的文件（例如你自己的技能，或旧版 UDS 误拷入、后来已移除的文件夹）。',
        // Installation prompts
        offerSkillsInstallation: 'Skills 安装',
        offerCommandsInstallation: '斜线命令安装',
        selectSkillsToInstall: '选择要安装 Skills 的 AI 工具：',
        selectCommandsToInstall: '选择要安装斜线命令的 AI 工具：',
        skipInstallation: '跳过',
        skillsInstalledSuccess: '已为 {count} 个 AI 工具安装 Skills',
        commandsInstalledSuccess: '已为 {count} 个 AI 工具安装斜线命令',
        // Read-only hint
        missingSkillsHint: '提示：执行 `uds update` 安装缺少的 Skills/斜线命令',
        // 提交前检查是否真的会被 git 执行（uds init 写了检查文件，却没确认 git 会跑它——这里只回报，不写入）
        hookNotWiredTitle: '⚠ [pre-commit] {file} 已安装，但 git 实际不会执行它。',
        hookNotWiredOverride: '  git core.hooksPath 已设定为“{path}”——UDS 不会覆盖它。请确认该路径下的文件也会执行 `universal-dev-standards check`（要用已安装的 CLI——不要用短名称 uds，它在 npm registry 上是不相干的包），或自行改用：git config --local core.hooksPath .husky',
        hookNotWiredUnwired: '  git core.hooksPath 未设定，而 {file} 也不在 git 默认会读取的路径上。',
        hookNotWiredFix: '  修复方式（仅对此 clone 生效，不会进版控，其他人 clone 后要自己再跑一次）：git config --local core.hooksPath .husky',
        hookNotWiredFixNative: '  修复方式：把 core.hooksPath 改回默认（git config --local --unset core.hooksPath），或改在“{path}”下也加上 `uds check`。',
        hookNotWiredFixLegacy: '  修复方式，顺序不可颠倒——这个文件还留着 `_/husky.sh`（husky v8 旧语法），它 source 的目录只有在 husky 自己的 bootstrap 跑过后才存在：(1) 先删掉 {file} 里的这一行：`. "$(dirname -- "$0")/_/husky.sh"`；(2) 再执行：git config --local core.hooksPath .husky（仅对此 clone 生效，不会进版控，其他人要自己再做一次）。只做 (2) 不做 (1) 会让每一次提交都失败，打印找不到 `_/husky.sh` 的错误（macOS 为“No such file or directory”、Linux 为“.: cannot open”）。',
        hookNotWiredLegacyV8Fix: '  另外：{file} 还留着 `_/husky.sh`（husky v8 旧语法）——这一行也要删掉，不然上面的修复方式会让每一次提交都失败，打印找不到 `_/husky.sh` 的错误（macOS 为“No such file or directory”、Linux 为“.: cannot open”）。',
        // 缺少 shebang：与 wiring 无关——POSIX git 在 ENOEXEC（hook 没有 shebang）
        // 时会回退用 /bin/sh 执行，git for Windows 没有这个后备机制，每次提交
        // 都会失败，消息是“cannot spawn {file}: No such file or directory”。
        // 2026-09-27 于 CI（windows-latest）实测。
        hookMissingShebangTitle: '⚠ [pre-commit] {file} 没有 shebang 行——在 Windows 上 git 无法执行它。',
        hookMissingShebangFix: '  修复方式：在 {file} 的第一行加上 shebang `#!/bin/sh`（由 husky 管理的 hook，下次 `uds init` 动到它时会自动处理），或重新运行 `uds init`。',
        hookBareUdsTitle: '⚠ [pre-commit] {file} 会请 npm 执行裸名称 uds，而它在 npm registry 上是不相干的包（不是本项目）。',
        hookBareUdsFix: '  修复方式：运行 `uds update`——它会把 UDS 自己写入的那一行换成只执行已安装 UDS CLI 的写法。你自己写或改过的那一行不会被动，请自行改成 `universal-dev-standards check`。',
        // Summary mode (--summary)
        summary_mode: {
          title: 'UDS 状态摘要',
          notInitialized: '尚未初始化',
          manifestError: 'Manifest 错误',
          version: '版本',
          level: '等级',
          files: '文件',
          skills: 'Skills',
          commands: '斜线命令'
        }
      },

      // audit command (commands/audit.js)
      audit: {
        title: 'UDS 审计报告',
        healthTitle: '健康检查',
        patternsTitle: '检测到的模式',
        frictionsTitle: '摩擦点',
        notInitialized: '此项目尚未初始化 UDS',
        suggestInit: '执行 `uds init` 安装标准',
        allHealthy: '所有文件完整',
        submitPrompt: '选择要提交的发现：',
        userCommentsPrompt: '补充说明（选填）：',
        reportTitle: 'UDS 审计反馈',
        dryRunNotice: '预览模式 — 未创建 issue',
        offlineNoSubmit: '离线模式：不提交回报。',
        offlineDryRunHint: '  要预览内容请加 --dry-run；要提交请去掉 --offline 再运行。',
        ghNotFound: '未找到 gh CLI，使用浏览器链接',
        copiedToClipboard: '完整报告已复制到剪贴板',
        urlTruncated: '报告过长无法放入 URL，已使用摘要。完整报告已复制到剪贴板。',
        quietSummary: '健康：{health} | 模式：{patterns} | 摩擦：{frictions}',
        noFindings: '未发现问题。您的 UDS 安装正常！',
        // Issue #344：反馈流程（`uds audit --report`）与它发出的报告正文。
        confirmSend: '要将这份报告以公开 issue 发送到 {repo} 吗？',
        reviewBeforeSend: '这是即将发送的报告：',
        notSent: '未发送，没有提交任何东西。',
        titleLine: '标题：{title}',
        labelsLine: '标签：{labels}',
        noFindingsSelected: '没有选择任何发现，跳过提交。',
        issueCreated: '已创建 issue：{url}',
        openingBrowser: '正在打开浏览器创建 issue...',
        failedToSubmit: '提交失败：{error}',
        createManually: '请手动创建 issue：{url}',
        createIssueAt: '创建 issue：{url}',
        submitFeedbackHint: '提交反馈：uds audit --report',
        evidenceLine: '证据：{value}',
        suggestedLine: '建议：{value}',
        findingGroups: { health: '健康', pattern: '模式', friction: '摩擦' },
        frictionTypes: { modified: '已修改', 'not-installed': '未安装', unused: '未使用', orphaned: '孤立' },
        report: {
          udsVersion: 'UDS 版本',
          nodeVersion: 'Node 版本',
          os: '操作系统',
          healthIssues: '健康问题',
          patternSuggestions: '模式建议',
          evidence: '证据',
          frictionReports: '摩擦反馈',
          userComments: '用户留言',
          detailSeparator: '：',
          titleHealth: '{count} 项健康问题',
          titlePatterns: '{count} 项模式',
          titleFrictions: '{count} 项摩擦',
          titleSeparator: '、',
          titleNone: '没有问题'
        }
      },

      // update command
      update: {
        skillsNoUserPath: '没有用户级别的 skills 文件夹（只有项目级别），这次更新没有处理它。要把它的技能装进这个项目，请执行：uds config --type skills --ai-tool antigravity --skills-location project',
        errorExitOffer: {
          title: '  错误信息单一出口闸门',
          guards: '    防的是：每个调用端各自把错误响应拼成给人看的字符串。',
          drift: '    第一处是实现，第二处开始就会各写各的，而界面上只剩一句 Bad Request。',
          willWrite: '    要写入：scripts/check-error-exit.mjs（纯 Node、零依赖、{kb}KB）',
          exit2a: '    写入后它会 exit 2 直到你填好 CONFIG——那是刻意的，',
          exit2b: '    一支在新 repo 里静静回绿的闸门跟一支没装的无从分辨。',
          question: '要把这道闸门写进 scripts/check-error-exit.mjs 吗？',
          skipped: '  跳过。`uds check` 之后会再提醒，但不会自己写进去。',
          written: '  ✓ 已写入 scripts/check-error-exit.mjs',
          next: '    下一步：填好文件头的 CONFIG，然后把它接进你的 CI 或 pre-commit。',
        },
        title: '通用开发标准 - 更新',
        // CLI update
        cliUpdateAvailable: '⚡ 新 CLI 版本可用！',
        bundledVersion: '您的捆绑版本',
        latestOnNpm: 'npm 最新版本',
        whatToDo: '您想要做什么？',
        updateCliFirst: '先更新 CLI（推荐）',
        continueWithCurrent: '继续使用当前 CLI',
        cancel: '取消',
        operationCancelled: '操作已取消。',
        updatingCli: '正在更新 CLI...',
        cliUpdated: 'CLI 更新成功！',
        rerunUpdate: '✓ 请再次运行 `uds update` 更新标准。',
        cliUpdateFailed: 'CLI 更新失败',
        permissionIssue: '这可能是由于权限问题。',
        tryManually: '请手动尝试：',
        // Version info
        currentVersion: '当前版本',
        latestVersion: '最新版本',
        upToDate: '✓ 标准是最新的。',
        // pre-commit hook 迁移（npm registry 上的裸名称 uds 不是本项目）
        hookMigrated: '✓ .husky/pre-commit：已把旧版 UDS 写入的那一行（它会请 npm 解析裸名称 uds，而那不是本项目）换成只执行已安装 UDS CLI 的写法。',
        hookWouldMigrate: '+ .husky/pre-commit：将把旧版 UDS 写入的那一行（它会请 npm 解析裸名称 uds，而那不是本项目）换成只执行已安装 UDS CLI 的写法。',
        hookLegacyKept: '⚠ .husky/pre-commit 第 {line} 行（“{text}”）会请 npm 解析裸名称 uds，而它在 npm registry 上是不相干的包。这一行不是 UDS 写入的原样，所以没有动它。请自行改成 universal-dev-standards check——需要在本项目或 PATH 上已安装 UDS CLI。',
        hookMigrateFailed: '⚠ 无法改写 .husky/pre-commit：{error}。请 npm 解析裸名称 uds 的那一行仍在，请自行改成 universal-dev-standards check。',
        hookNativeMigrated: '✓ .git/hooks/pre-commit：已把旧版 UDS 写入的钩子（{from}）换成现行版本。旧的会把检查的错误丢掉、让每个 commit 都通过；新的会在 `check --ci` 报告问题时拦下 commit。',
        hookNativeWouldMigrate: '+ .git/hooks/pre-commit：将把旧版 UDS 写入的钩子（{from}）换成现行版本。旧的会把检查的错误丢掉、让每个 commit 都通过；新的会在 `check --ci` 报告问题时拦下 commit。',
        hookNativeKept: '⚠ .git/hooks/pre-commit 第 {line} 行（“{text}”）会执行 UDS 检查，但不论查到什么都让 commit 通过。这个文件不是 UDS 写入的原样，所以没有动它。请自行把那一行改成 universal-dev-standards check --ci——需要在本项目或 PATH 上已安装 UDS CLI。',
        hookHuskyCiMigrated: '✓ .husky/pre-commit：UDS 区块现在执行 `check --ci`，检查发现问题时钩子会拦下 commit。（较早的 beta 写入的区块只跑 `check`，标准文件被改了也返回 0。）',
        hookHuskyCiWouldMigrate: '+ .husky/pre-commit：将把 UDS 区块改成执行 `check --ci`，检查发现问题时钩子会拦下 commit。（较早的 beta 写入的区块只跑 `check`，标准文件被改了也返回 0。）',
        hookNativePassedMigrated: '✓ .git/hooks/pre-commit：不再于提交警告下方打印“Pre-commit checks passed”。',
        hookNativePassedWouldMigrate: '+ .git/hooks/pre-commit：将不再于提交警告下方打印“Pre-commit checks passed”。',
        hookNativeFromLegacy: 'UDS 5.x 至 6.13.1：`uds check 2>/dev/null || true`',
        hookNativeFromWithoutCi: 'UDS 6.14.0 的 beta：`check` 没带 `--ci`',
        hookNativeFailed: '⚠ 无法改写 .git/hooks/pre-commit：{error}。它仍会让每个 commit 通过——请自行把其中的 UDS 检查那一行换成 universal-dev-standards check --ci。',
        newerVersion: '（您有比注册表更新的版本：{version}）',
        updateAvailable: '有可用更新：{current} → {latest}',
        // Files
        filesToUpdate: '要更新的文件：',
        // Confirmation
        confirmUpdate: '确认更新？这将覆盖现有文件。',
        updateCancelled: '更新已取消。',
        // Spinners
        updatingStandards: '正在更新标准...',
        updatedStandards: '已更新 {count} 个标准文件',
        syncingIntegrations: '正在同步集成文件...',
        syncedIntegrations: '已同步 {count} 个集成文件',
        prunedOrphanedBlockHashes: '已清除 {count} 个孤儿集成哈希：{files}',
        droppedRetiredHashes: '已清掉 {count} 笔 manifest 记录——这些文件 UDS 已不再发布，而且本来就已经不在了：',
        droppedForeignSkillHashes: '已清掉 {count} 条技能记录——它们描述的不是 UDS 安装的文件。',
        droppedForeignCommandHashes: '已清掉 {count} 条命令记录——UDS 不发布这些命令。',
        droppedForeignNames: '已从 manifest 清掉 {count} 个技能／命令名称——UDS 不发布，或并未安装。',
        // Success
        updateSuccess: '✓ 标准更新成功！',
        versionUpdated: '版本：{current} → {latest}',
        integrationsSynced: '集成文件已同步：{count}',
        errorsOccurred: '⚠ {count} 个文件无法更新：',
        // Skills update
        skillsUpdateAvailable: 'Skills 更新可用：',
        skillsCurrent: '当前',
        skillsLatest: '最新',
        updateViaMarketplace: '通过 Plugin Marketplace 更新：',
        autoUpdate: '自动更新：重启 Claude Code（启动时更新）',
        manualUpdate: '手动：运行 /plugin marketplace update asia-ostrich',
        skillsUpdateCommand: '更新方式：uds update --apply --skills',
        // Integrations only
        updatingIntegrationsOnly: '仅更新集成文件...',
        noAiToolsConfigured: '⚠ manifest 中未配置 AI 工具。',
        runConfigure: '运行 `uds config` 添加 AI 工具。',
        regeneratingIntegrations: '正在重新生成集成文件...',
        regeneratedIntegrations: '已重新生成 {count} 个集成文件',
        integrationsSuccess: '✓ 集成文件更新成功！',
        filesUpdatedList: '已更新文件：{files}',
        integrationsErrors: '⚠ {count} 个错误：',
        // Sync refs
        syncingRefs: '正在同步集成引用...',
        noIntegrationConfigs: '⚠ manifest 中未找到集成配置。',
        integrationConfigsBackfilled: '已从 manifest 重建 {count} 个集成文件的配置。',
        integrationConfigsRequired: '引用同步需要集成配置。',
        thisHappensWhen: '发生这种情况时：',
        oldVersion: '- 项目使用旧版 UDS 初始化',
        manuallyCopied: '- 集成文件是手动复制，不是生成的',
        toFixThis: '要修复此问题，您可以：',
        reinitialize: '1. 重新初始化项目：uds init（先删除 .standards/）',
        manuallyUpdateFiles: '2. 手动更新集成文件',
        expectedCategories: 'manifest.standards 的预期类别：',
        skipping: '跳过 {path}：文件未找到',
        alreadyInSync: '{path}：已同步',
        unknownTool: '⚠ {path}：未知工具，跳过',
        updated: '✓ 已更新 {path}',
        categoriesChanged: '类别：{old} → {new}',
        failedToUpdate: '✗ 更新 {path} 失败：{error}',
        updatedCount: '✓ 已更新 {count} 个集成文件',
        skippedCount: '跳过 {count} 个文件（已同步或未找到）',
        // New features discovery
        newFeaturesAvailable: '发现新功能',
        newFeaturesAvailableHint: '提示：您的 AI 工具有新功能可用',
        skillsNotInstalledFor: '以下 AI 工具尚未安装 Skills：',
        commandsNotInstalledFor: '以下 AI 工具尚未安装斜线命令：',
        installSkillsNow: '是否要为这些 AI 工具安装 Skills？',
        installCommandsNow: '是否要为这些 AI 工具安装斜线命令？',
        selectSkillsToInstall: '选择要安装 Skills 的 AI 工具：',
        selectCommandsToInstall: '选择要安装斜线命令的 AI 工具：',
        skipSkillsInstallation: '跳过 Skills 安装',
        skipCommandsInstallation: '跳过斜线命令安装',
        skipValidationError: '选择「跳过」时不能同时选择其他选项',
        skillsLevelQuestion: 'Skills 要安装到哪里？',
        projectLevel: '项目级别',
        userLevel: '用户级别',
        installingNewSkills: '正在安装 Skills...',
        installingNewCommands: '正在安装斜线命令...',
        newSkillsInstalled: '已为 {count} 个 AI 工具安装 Skills',
        newSkillsInstalledWithErrors: '安装 Skills 时发生 {errors} 个错误',
        newCommandsInstalled: '已为 {count} 个 AI 工具安装斜线命令',
        newCommandsInstalledWithErrors: '安装斜线命令时发生 {errors} 个错误',
        // Outdated Skills/Commands
        skillsOutdatedFor: '以下 AI 工具有 Skills 更新：',
        commandsOutdatedFor: '以下 AI 工具有斜线命令更新：',
        selectSkillsToUpdate: '选择要更新 Skills 的 AI 工具：',
        selectCommandsToUpdate: '选择要更新斜线命令的 AI 工具：',
        skipSkillsUpdate: '跳过 Skills 更新',
        skipCommandsUpdate: '跳过斜线命令更新',
        updatingSkills: '正在更新 Skills...',
        skillsUpdated: '已为 {count} 个 AI 工具更新 Skills',
        skillsUpdatedWithErrors: '更新 Skills 时发生 {errors} 个错误',
        updatingCommands: '正在更新斜线命令...',
        commandsUpdated: '已为 {count} 个 AI 工具更新斜线命令',
        commandsUpdatedCounts: '已为 {tools} 个 AI 工具更新 {commands} 个斜线命令：{locations}',
        commandsUpdatedWithErrors: '更新斜线命令时发生 {errors} 个错误',
        // New standards detection
        newStandardsFound: '有 {count} 个新标准可用（上游有、这个项目没有）：',
        installNewStandards: '是否安装这些新标准？',
        installingNewStandards: '正在安装新标准...',
        newStandardsInstalled: '已安装 {count} 个新标准',
        // Marketplace detection
        alreadyViaMarketplace: '已通过 Marketplace 安装',
        marketplaceCoexistNote: '注意：文件安装将与 Marketplace 版本并存',
        // Duplicate cleanup
        cleaningDuplicates: '检查重复安装...',
        duplicatesFound: '发现重复安装：',
        duplicatesCleaned: '已清理 {count} 个重复安装',
        legacyCleaned: '已清理 {count} 个旧版命令文件',
        noDuplicatesFound: '未发现重复安装',
        // Post-update integrity check
        missingAfterUpdate: '⚠ 更新后仍有 {count} 个文件缺失',
        restoreMissingPrompt: '是否批量还原 {count} 个缺失的文件？',
        restoringMissing: '正在还原缺失的文件...',
        restoredCount: '已还原 {restored}/{total} 个文件'
      },

      // configure command
      configure: {
        title: '通用开发标准 - 配置',
        currentConfig: '当前配置：',
        selectOption: '您想要配置什么？',
        // Menu options
        optionFormat: '格式（AI/人工）',
        optionWorkflow: 'Git 工作流策略',
        optionMergeStrategy: '合并策略',
        optionOutputLanguage: '产出语言',
        optionTestLevels: '测试级别',
        optionAITools: 'AI 工具 - 添加/删除 AI 集成',
        optionLevel: '采用级别 - 更改级别 1/2/3',
        optionContentMode: '内容模式 - 更改 full/index/minimal',
        optionMethodology: '方法论 - 更改开发方法论',
        optionReleaseMode: '发布模式 - CI/CD、手动或混合',
        optionAll: '所有选项',
        experimental: '[实验性]',
        // Labels
        gitWorkflow: 'Git 工作流',
        releaseMode: '发布模式',
        mergeStrategy: '合并策略',
        outputLanguage: '产出语言',
        testLevels: '测试级别',
        // Spinners
        removingIntegrations: '正在移除集成文件...',
        integrationsRemoved: '集成文件已移除',
        updatingConfig: '正在更新配置...',
        configUpdated: '配置已更新',
        addingStandards: '正在为更高级别添加新标准...',
        standardsAdded: '新标准已添加',
        regeneratingIntegrations: '正在重新生成集成文件...',
        regeneratedIntegrations: '已重新生成 {count} 个集成文件',
        // Messages
        removed: '已移除',
        couldNotRemove: '无法移除',
        noChanges: '未进行更改。',
        newConfig: '新配置：',
        applyChanges: '应用这些更改？',
        configCancelled: '配置已取消。',
        configSuccess: '✓ 配置更新成功！',
        newOptionsCopied: '已复制 {count} 个新选项/标准文件',
        integrationsRegenerated: '已重新生成 {count} 个集成文件',
        errorsOccurred: '⚠ 发生 {count} 个错误：',
        // Skills and Commands configuration
        optionSkills: 'Skills - 管理 Skills 安装',
        optionCommands: '命令 - 管理斜杠命令',
        noAiToolsConfigured: '未配置 AI 工具',
        addAiToolsFirst: '请先添加 AI 工具：uds config --type ai_tools',
        currentSkillsStatus: '当前 Skills 状态：',
        currentCommandsStatus: '当前命令状态：',
        notInstalled: '未安装',
        skillsAction: '您想对 Skills 做什么？',
        commandsAction: '您想对命令做什么？',
        installSkills: '安装/更新 Skills',
        installCommands: '安装/更新命令',
        viewStatus: '仅查看状态',
        installingSkills: '正在安装 Skills...',
        installingCommands: '正在安装命令...',
        skillsInstallSuccess: 'Skills 安装成功',
        skillsInstallPartial: 'Skills 安装但有部分问题',
        commandsInstallSuccess: '命令安装成功',
        commandsInstallPartial: '命令安装但有部分问题',
        totalInstalled: '总共安装',
        errors: '错误',
        noCommandSupportedTools: '未配置支持命令的 AI 工具',
        commandSupportedList: '支持命令的工具：OpenCode、Copilot、Roo Code、Gemini CLI',
        commandsInstalled: '个命令',
        // Smart apply
        applyChangesNow: '是否立即应用变更？（重新生成集成文件）',
        runUpdateLater: '稍后执行 `uds update --integrations-only` 以应用变更',
        applyingChanges: '正在应用变更...',
        changesApplied: '变更应用成功',
        // Declined features
        previouslyDeclined: '之前已拒绝',
        reinstallDeclinedSkills: '重新安装已拒绝的 Skills',
        reinstallDeclinedCommands: '重新安装已拒绝的斜杠命令',
        skillsLevelQuestion: 'Skills 要安装到哪里？',
        projectLevel: '项目级别',
        userLevel: '用户级别',
        // Marketplace detection
        viaMarketplace: '通过 Marketplace',
        marketplaceOnly: '仅 Marketplace（无本地文件）',
        marketplaceCoexistNote: '注意：文件安装将与 Marketplace 版本并存'
      },

      // uninstall command
      uninstall: {
        title: 'UDS 卸载',
        selectCategories: '选择要移除的类别：',
        categoryHooks: 'Git Hooks',
        categorySkills: 'Skills 与命令',
        categoryIntegrations: '集成文件',
        categoryStandards: '标准',
        category_hooks: 'Hooks',
        category_skills: 'Skills',
        category_integrations: '集成文件',
        category_standards: '标准',
        nothingSelected: '未选择任何项目。已中止。',
        dryRunMode: '（预览模式 — 不会修改任何文件）',
        dryRunHint: '预览完成。移除 --dry-run 以实际执行。',
        previewTitle: '将执行以下变更：',
        willRemove: '移除',
        willSkip: '跳过',
        confirmUninstall: '确定要执行卸载吗？',
        integrationAction: '如何处理？',
        removeBlockOnly: '仅移除 UDS 区块（保留用户内容）',
        deleteEntireFile: '删除整个文件',
        skipFile: '跳过此文件',
        uninstallSuccess: '✓ 卸载完成。',
        uninstallPartial: '⚠ 卸载完成但有错误。',
        removed: '已移除',
        skippedLabel: '已跳过',
        errorsLabel: '错误',
        cannotPrompt: '无法询问确认：当前没有可回答提示的终端（非交互 shell、CI 或管道）。',
        cannotPromptHint: '尚未更改任何文件。请加上 --yes 提前确认，或加上 --dry-run 预览变更。',
        promptClosed: '提示在回答前被关闭。尚未更改任何文件。',
        promptClosedMidRun: '执行途中提示被关闭。已完成的步骤保持完成；请再运行一次 `uds uninstall` 完成其余部分。'
      }
    }
  }
};

// Current language setting (can be changed at runtime)
let currentLang = 'en';

// Track if language was explicitly set by user via --ui-lang flag
let languageExplicitlySet = false;

/**
 * Set the current UI language
 * @param {string} lang - Language code ('en', 'zh-tw' or 'zh-cn')
 */
export function setLanguage(lang) {
  if (messages[lang]) {
    currentLang = lang;
  } else {
    currentLang = 'en';
  }
}

/**
 * Set language explicitly (user provided --ui-lang flag)
 * This marks the language as explicitly set so it won't be overridden
 * @param {string} lang - Language code ('en', 'zh-tw' or 'zh-cn')
 */
export function setLanguageExplicit(lang) {
  setLanguage(lang);
  languageExplicitlySet = true;
}

/**
 * Check if language was explicitly set by user via --ui-lang flag
 * @returns {boolean} True if language was explicitly set
 */
export function isLanguageExplicitlySet() {
  return languageExplicitlySet;
}

/**
 * Get the current UI language
 * @returns {string} Current language code
 */
export function getLanguage() {
  return currentLang;
}

/**
 * Get messages for the current language
 * @returns {Object} Messages object for current language
 */
export function t() {
  return messages[currentLang] || messages.en;
}

/**
 * Fill the `{name}` placeholders of a message with values. A placeholder with no value is left as written, so a typo in a
 * message shows up on the screen instead of printing "undefined".
 * @param {string} template - Message text with `{name}` placeholders
 * @param {Object<string, string|number>} [values]
 * @returns {string}
 */
export function fill(template, values = {}) {
  return template.replace(/\{(\w+)\}/g, (whole, name) => (name in values ? String(values[name]) : whole));
}

/**
 * Get a specific message by path
 * @param {string} path - Dot-separated path to message (e.g., 'contentMode.title')
 * @returns {*} Message value or undefined
 */
export function msg(path) {
  const parts = path.split('.');
  let result = messages[currentLang] || messages.en;
  for (const part of parts) {
    if (result && typeof result === 'object') {
      result = result[part];
    } else {
      return undefined;
    }
  }
  return result;
}

/**
 * Detect language from environment or locale setting.
 *
 * Resolution order (XSPEC-239 §Req-3 / P1-CLI-3):
 *   1. explicit `locale` arg (from CLI `--locale`)
 *   2. `UDS_LOCALE` env var (UDS-specific override; takes precedence over LANG)
 *   3. POSIX locale env vars (`LANG` / `LC_ALL` / `LC_MESSAGES`)
 *   4. `'en'`
 *
 * @param {string|null} locale - Locale setting from CLI options
 * @returns {string} Detected language code ('zh-tw' | 'zh-cn' | 'en')
 */
export function detectLanguage(locale) {
  // 1. If locale is explicitly set, use it
  if (locale === 'zh-tw') {
    return 'zh-tw';
  }
  if (locale === 'zh-cn') {
    return 'zh-cn';
  }

  // 2. UDS-specific env var (P1-CLI-3): preferred over generic POSIX LANG so
  // adopters can opt into a specific UDS locale in CI without touching LANG.
  if (process.env.UDS_LOCALE) {
    const v = process.env.UDS_LOCALE.toLowerCase();
    if (v === 'zh-tw' || v === 'zh_tw') return 'zh-tw';
    if (v === 'zh-cn' || v === 'zh_cn') return 'zh-cn';
    if (v === 'en') return 'en';
    // Unknown UDS_LOCALE values fall through to LANG detection below
  }

  // 3. Check POSIX environment variables
  const envLang = process.env.LANG || process.env.LC_ALL || process.env.LC_MESSAGES || '';
  if (envLang.toLowerCase().includes('zh_tw') || envLang.toLowerCase().includes('zh-tw')) {
    return 'zh-tw';
  }
  if (envLang.toLowerCase().includes('zh_cn') || envLang.toLowerCase().includes('zh-cn')) {
    return 'zh-cn';
  }

  // 4. Default to English
  return 'en';
}
