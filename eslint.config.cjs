/**
 * External dependencies
 */
const { escapeRegExp } = require( 'lodash' );
const wpPlugin = require( '@wordpress/eslint-plugin' );
const eslintComments = require( '@eslint-community/eslint-plugin-eslint-comments/configs' );

/**
 * Internal dependencies
 */
const { version } = require( './package' );
const kubioPlugin = require( './bin/eslint-plugin-kubio/index.cjs' );

/**
 * Regular expression string matching a SemVer string with equal major/minor to
 * the current package version. Used in identifying deprecations.
 *
 * @type {string}
 */
const majorMinorRegExp =
	escapeRegExp( version.replace( /\.\d+$/, '' ) ) + '(\\.\\d+)?';

module.exports = [
	{
		ignores: [
			'**/.cache/**',
			'**/build/**',
			'**/build-module/**',
			'**/build-style/**',
			'**/build-types/**',
			'**/node_modules/**',
			'**/vendor/**',
			'**/wordpress/**',
			// written by bin/gen-bg-patterns.js from patterns.json
			'src/packages/style-manager/src/bg-patterns/patterns.js',
		],
	},

	...wpPlugin.configs.recommended,
	eslintComments.recommended,

	{
		linterOptions: {
			// eslint 8 did not report them, keep it that way
			reportUnusedDisableDirectives: 'off',
		},
		languageOptions: {
			globals: {
				wp: 'off',
				jQuery: 'readonly',
				Colibri: 'readonly',
				ResizeObserver: 'readonly',
				MutationObserver: 'readonly',
				top: 'readonly',
				navigator: 'readonly',
				KUBIO_ENV: 'readonly',
			},
		},
		settings: {
			jsdoc: {
				mode: 'typescript',
			},
		},
		rules: {
			// eslint 9 changed the `caughtErrors` default to "all", keep the eslint 8 one
			'no-unused-vars': [
				'error',
				{ ignoreRestSiblings: true, caughtErrors: 'none' },
			],
			'@wordpress/dependency-group': 'off', // off the dependency-group automagic
			'@wordpress/react-no-unsafe-timeout': 'error',
			'import/no-extraneous-dependencies': 'off', // off the extraneous dependencies
			'@wordpress/i18n-text-domain': [
				'error',
				{
					allowedTextDomain: 'kubio',
				},
			],
			'no-restricted-syntax': [
				'error',
				// NOTE: We can't include the forward slash in our regex or
				// we'll get a `SyntaxError` (Invalid regular expression: \ at end of pattern)
				// here. That's why we use \\u002F in the regexes below.
				{
					selector:
						'ImportDeclaration[source.value=/^@wordpress\\u002F.+\\u002F/]',
					message:
						'Path access on WordPress dependencies is not allowed.',
				},
				{
					selector:
						'ImportDeclaration[source.value=/^@kubio\\u002F.+\\u002F/]',
					message:
						'Path access on Kubio dependencies is not allowed.',
				},
				{
					selector: 'ImportDeclaration[source.value="react"]',
					message: 'Use @wordpress/element instead of react',
				},
				{
					selector:
						'ImportDeclaration[source.value=/^react-spring(?!\\u002Fweb.cjs)/]',
					message:
						'The react-spring dependency must specify CommonJS bundle: react-spring/web.cjs',
				},
				{
					selector:
						'CallExpression[callee.name="deprecated"] Property[key.name="version"][value.value=/' +
						majorMinorRegExp +
						'/]',
					message:
						'Deprecated functions must be removed before releasing this version.',
				},
				{
					selector:
						'ImportDeclaration[source.value="redux"] Identifier.imported[name="combineReducers"]',
					message: 'Use `combineReducers` from `@wordpress/data`',
				},
				{
					selector:
						'ImportDeclaration[source.value="lodash"] Identifier.imported[name="memoize"]',
					message: 'Use memize instead of Lodash’s memoize',
				},
				{
					selector:
						'CallExpression[callee.object.name="page"][callee.property.name="waitFor"]',
					message: 'Prefer page.waitForSelector instead.',
				},
				{
					selector:
						'JSXAttribute[name.name="id"][value.type="Literal"]',
					message:
						'Do not use string literals for IDs; use withInstanceId instead.',
				},
				{
					// Discourage the usage of `Math.random()` as it's a code smell
					// for UUID generation, for which we already have a higher-order
					// component: `withInstanceId`.
					selector:
						'CallExpression[callee.object.name="Math"][callee.property.name="random"]',
					message:
						'Do not use Math.random() to generate unique IDs; use withInstanceId instead. (If you’re not generating unique IDs: ignore this message.)',
				},
				{
					selector:
						'CallExpression[callee.name="withDispatch"] > :function > BlockStatement > :not(VariableDeclaration,ReturnStatement)',
					message:
						'withDispatch must return an object with consistent keys. Avoid performing logic in `mapDispatchToProps`.',
				},
				{
					selector:
						'LogicalExpression[operator="&&"][left.property.name="length"][right.type="JSXElement"]',
					message:
						'Avoid truthy checks on length property rendering, as zero length is rendered verbatim.',
				},
			],
			// Temporarily converted to warning until all errors are resolved.
			// See https://github.com/WordPress/gutenberg/pull/22771 for the eslint-plugin-jsdoc update.
			'jsdoc/check-param-names': 'warn',
			'jsdoc/require-param': 'warn',
		},
	},

	// TypeScript ( the forked block-editor follows upstream's .ts / .tsx files ): the rule above would report the
	// parameter names of function types, the TypeScript version of the rule understands them
	{
		files: [ '**/*.ts', '**/*.tsx' ],
		rules: {
			'no-unused-vars': 'off',
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ ignoreRestSiblings: true, caughtErrors: 'none' },
			],
		},
	},

	// Unit tests.
	...wpPlugin.configs[ 'test-unit' ].map( ( config ) => ( {
		...config,
		files: [ '**/@(test|__tests__)/**/*.js', '**/?(*.)test.js' ],
	} ) ),

	// The frontend scripts: component options come from markup ( see bin/eslint-plugin-kubio )
	{
		files: [
			'src/packages/scripts/src/**/*.js',
			'src/packages/block-library/src/frontend.js',
			'src/packages/block-library/src/frontend-pro.js',
			'src/packages/block-library/src/**/frontend.js',
			'src/packages/block-library/src/**/frontend/**/*.js',
			'src/packages/block-library/src/slider/scripts/**/*.js',
		],
		plugins: {
			kubio: kubioPlugin,
		},
		rules: {
			'kubio/no-unsafe-jquery-html': 'error',
		},
	},

	{
		files: [ 'bin/**/*.js' ],
		rules: {
			'no-console': 'off',
		},
	},
];
