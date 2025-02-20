import { types } from './types';
import _, { merge } from 'lodash';
import { columnWidth } from '@kubio/style-manager';
import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../blocks-list';
import {
	ctaDefault,
	logoDefault,
	menuDefault,
	spacingDefault,
} from '../data/default-content/children';
import { applyColumnWidth } from '../../column/utils';

const NavLayoutsEnum = types.NavLayoutsEnum;
const { ColumnWidthTypes } = columnWidth;

const getPercentageColumn = ( percentage ) => {
	return {
		type: ColumnWidthTypes.CUSTOM,
		custom: {
			value: percentage,
			unit: '%',
		},
	};
};

const getAutoColumn = () => {
	return {
		type: ColumnWidthTypes.FLEX_GROW,
	};
};

const getFitToContentColumn = () => {
	return {
		type: ColumnWidthTypes.FIT_TO_CONTENT,
	};
};

const getContentForColumnType = ( type ) => {
	const byType = {
		logo: logoDefault,
		menu: menuDefault(),
		custom: ctaDefault(),
		spacing: spacingDefault,
	};
	return byType[ type ] ? [ byType[ type ] ] : [];
};

const NavigationColumnFactory_ = ( type, options, structureOnly = false ) => {
	const sticky = _.get( options, 'sticky' );
	let localStyle;
	const width = applyColumnWidth( {}, options.width, options.mobileWidth );
	if ( sticky ) {
		localStyle = {
			ancestor: {
				sticky: width,
			},
		};
	} else {
		localStyle = width;
	}
	const column = composeBlockWithStyle(
		NamesOfBlocks.COLUMN,
		{
			_style: localStyle,
			props: merge( {
				layout: {
					verticalAlign: 'center',
				},
				internal: {
					navContent: {
						type,
					},
				},
			} ),
		},
		structureOnly ? [] : getContentForColumnType( type )
	);

	return {
		type,
		block: column,
		options,
	};
};

const generateNavLayouts = ( structureOnly = false, sticky = false ) => {
	const NavigationColumnFactory = ( type, options ) => {
		return NavigationColumnFactory_( type, options, structureOnly );
	};
	const layouts = {
		[ NavLayoutsEnum.LOGO_SPACING_MENU ]: {
			rows: [
				[
					NavigationColumnFactory( 'logo', {
						width: getFitToContentColumn(),
						mobileWidth: getAutoColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'spacing', {
						width: getAutoColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'menu', {
						width: getFitToContentColumn(),
						mobileWidth: getFitToContentColumn(),
						sticky,
					} ),
				],
			],
		},

		[ NavLayoutsEnum.LOGO_ABOVE_MENU ]: {
			rows: [
				[
					NavigationColumnFactory( 'logo', {
						width: getPercentageColumn( 100 ),
						mobileWidth: getAutoColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'menu', {
						width: getPercentageColumn( 100 ),
						mobileWidth: getFitToContentColumn(),
						sticky,
					} ),
				],
			],
			stickyLayout: NavLayoutsEnum.LOGO_SPACING_MENU,
		},

		[ NavLayoutsEnum.LOGO_MENU_CUSTOM ]: {
			rows: [
				[
					NavigationColumnFactory( 'logo', {
						width: getFitToContentColumn(),
						mobileWidth: getAutoColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'menu', {
						width: getAutoColumn(),
						mobileWidth: getFitToContentColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'custom', {
						width: getFitToContentColumn(),
						mobileWidth: getPercentageColumn( 100 ),
						sticky,
					} ),
				],
			],
			stickyLayout: NavLayoutsEnum.LOGO_MENU_CUSTOM,
		},
		[ NavLayoutsEnum.MENU_LOGO_CUSTOM ]: {
			rows: [
				[
					NavigationColumnFactory( 'menu', {
						width: getAutoColumn(),
						mobileWidth: getAutoColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'logo', {
						width: getFitToContentColumn(),
						mobileWidth: getFitToContentColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'custom', {
						width: getAutoColumn(),
						mobileWidth: getPercentageColumn( 100 ),
						sticky,
					} ),
				],
			],
			stickyLayout: NavLayoutsEnum.LOGO_MENU_CUSTOM,
		},
		[ NavLayoutsEnum.LOGO_CUSTOM_MENU_BELLOW ]: {
			rows: [
				[
					NavigationColumnFactory( 'logo', {
						width: getFitToContentColumn(),
						mobileWidth: getAutoColumn(),
						sticky,
					} ),
					NavigationColumnFactory( 'custom', {
						width: getAutoColumn(),
						mobileWidth: getPercentageColumn( 100 ),
						sticky,
					} ),
					NavigationColumnFactory( 'menu', {
						width: getPercentageColumn( 100 ),
						mobileWidth: getFitToContentColumn(),
						sticky,
					} ),
				],
			],
			stickyLayout: NavLayoutsEnum.LOGO_MENU_CUSTOM,
		},
	};

	return layouts;
};

const getNavLayouts = _.memoize( ( structureOnly = false ) => {
	const NavLayouts = generateNavLayouts( structureOnly, false );

	const NavLayoutsSticky = generateNavLayouts( structureOnly, true );

	const setStructureInfo = ( items ) => {
		_.each( items, ( item ) => {
			const names = [ [] ];
			_.each( item.rows, ( col, index ) => {
				if ( _.isArray( col ) ) {
					names[ index ] = _.map( col, 'type' );
				} else {
					names[ 0 ].push( col.type );
				}
			} );
			item.structure = names;
		} );
	};

	setStructureInfo( NavLayouts );
	setStructureInfo( NavLayoutsSticky );

	return {
		NavLayouts,
		NavLayoutsSticky,
	};
} );

export { getNavLayouts };
