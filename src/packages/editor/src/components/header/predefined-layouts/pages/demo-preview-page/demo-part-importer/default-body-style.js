import _ from 'lodash';
const extraBodyStyleDefaultStyle = {
	typography: {
		holders: {},
	},
};

const holders = [ 'a', 'lead', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' ];

holders.forEach( ( holderName ) => {
	_.set( extraBodyStyleDefaultStyle, `typography.holders.${ holderName }`, {
		transform: 'none',
		style: 'normal',
		decoration: 'none',
		// letterSpacing: {
		// 	value: '',
		// 	unit: 'px',
		// },
	} );
} );

export { extraBodyStyleDefaultStyle };
