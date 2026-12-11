module.exports = (api) => {
	api.cache(true);

	return {
		presets: ['@wordpress/babel-preset-default'],
		plugins: [
			'@babel/plugin-proposal-optional-chaining',
			'@babel/plugin-proposal-class-properties',
			'@emotion/babel-plugin',
			'babel-plugin-inline-json-import',
		],
		// TypeScript ( the 7.2 block-editor fork ): the types go first, so `declare` class fields are stripped before
		// a class fields transform sees them; the preset's own class fields transform does the rest
		overrides: [
			{
				test: /\.tsx$/,
				plugins: [
					[
						'@babel/plugin-transform-typescript',
						{allowDeclareFields: true, isTSX: true},
					],
					['@babel/plugin-proposal-class-properties', false],
				],
			},
			{
				test: /\.ts$/,
				plugins: [
					[
						'@babel/plugin-transform-typescript',
						{allowDeclareFields: true},
					],
					['@babel/plugin-proposal-class-properties', false],
				],
			},
		],
		compact: true,
	};
};
