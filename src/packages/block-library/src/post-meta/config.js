import { __ } from '@wordpress/i18n';
import _ from 'lodash';
const dateFormatOptions = [
	{ label: __( 'March 6, 2021', 'kubio' ), value: 'F j, Y' },
	{ label: __( 'March 6 2021', 'kubio' ), value: 'F j Y' },
	{ label: __( '6 March 2021', 'kubio' ), value: 'j F Y' },
	{ label: __( '6 March, 2021', 'kubio' ), value: 'j F, Y' },
	// translators: date format example ( day.month.year, e.g. 30.03.2021 ); keep the numeric format as is
	{ label: __( '30.03.2021', 'kubio' ), value: 'd.m.Y' },
	{ label: __( '03.30.2021', 'kubio' ), value: 'm.d.Y' },
	// translators: date format example ( day and short month name, e.g. 6 Mar ); translate the month abbreviation
	{ label: __( '6 Mar', 'kubio' ), value: 'j M' },
	{ label: __( 'Mar 6', 'kubio' ), value: 'M j' },
	// translators: date format example ( month name and day, e.g. March 6 ); translate the month name and keep the order natural for the language
	{ label: __( 'March 6', 'kubio' ), value: 'F j' },
	{ label: __( '6 March', 'kubio' ), value: 'j F' },
];
const phpToMomentFormat = ( format ) => {
	const phpToMomentMapper = {
		d: 'DD',
		F: 'MMMM',
		j: 'D',
		Y: 'YYYY',
		m: 'MM',
		M: 'MMM',
	};
	const newFormat = format.replace( /\w/g, ( match ) => {
		return _.get( phpToMomentMapper, match, match );
	} );
	return newFormat;
};
const properties = {
	dateFormatOptions,
};
export { properties, phpToMomentFormat };
