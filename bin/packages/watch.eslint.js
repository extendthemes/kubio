/**
 * The eslint config of the watcher: the project flat config, minus the rules that are noisy while typing ( unused
 * vars, formatting ). The full rules still run with `npm run lint-js`.
 */
const projectConfig = require( '../../eslint.config.cjs' );

module.exports = [
	...projectConfig,
	{
		rules: {
			'no-unused-vars': 'off',
			'no-console': 'off',
			'prettier/prettier': 'off',
			'jsx-a11y/no-static-element-interactions': 'off',
			'jsx-a11y/click-events-have-key-events': 'off',
		},
	},
];
