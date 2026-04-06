import { types } from './types';
const NavLayoutsEnum = types.NavLayoutsEnum;
import NamesOfBlocks from '../../blocks-list';
import _ from 'lodash';

import { supports } from '../../menu/menu-items-block-json-partial.json';

const InnerMenu = supports.kubio.elementsEnum.MAIN_MENU_UL;

const alignButtons = ( dataHelper, byMedia, state ) => {
	_.each( byMedia, ( value, media ) => {
		dataHelper.setStyle( 'textAlign', value, {
			media,
			ancestor: state === 'sticky' ? 'sticky' : '',
		} );
	} );
	alignColumnParent( dataHelper.withParent(), byMedia, state );
};

const alignLogo = ( dataHelper, byMedia, state ) => {
	const align = {
		left: 'flex-start',
		center: 'center',
		right: 'flex-end',
	};
	_.each( byMedia, ( value, media ) => {
		const storeOptions = {
			media,
			ancestor: state === 'sticky' ? 'sticky' : '',
			styledComponent: 'container',
		};
		const mappedValue = align[ value ];
		dataHelper.setStyle( 'alignItems', mappedValue, storeOptions );
		dataHelper.setStyle( 'justifyContent', mappedValue, storeOptions );
	} );
	alignColumnParent( dataHelper.withParent(), byMedia, state );
};

const alignMenu = ( dataHelper, byMedia, state ) => {
	const align = {
		left: 'flex-start',
		center: 'center',
		right: 'flex-end',
	};
	_.each( byMedia, ( value, media ) => {
		dataHelper.setStyle( 'justifyContent', align[ value ], {
			media,
			styledComponent: InnerMenu,
			ancestor: state === 'sticky' ? 'sticky' : '',
		} );
	} );
	alignColumnParent( dataHelper.withParent(), byMedia, state );
};

const onAddButtonsSpacing = ( dataHelper, state ) => {
	const value = {
		left: {
			unit: 'px',
			value: 20,
		},
		right: {
			unit: 'px',
			value: 0,
		},
	};
	[ 'mobile', 'tablet', 'desktop' ].forEach( ( media ) => {
		dataHelper.setStyle( 'margin', value, {
			media,
			ancestor: state === 'sticky' ? 'sticky' : '',
		} );
	} );
};

const alignColumnParent = ( dataHelper, byMedia, state ) => {
	_.each( byMedia, ( value, media ) => {
		dataHelper.setStyle( 'textAlign', value, {
			media,
			ancestor: state === 'sticky' ? 'sticky' : '',
		} );
	} );
};

// const changeMobileMenuBackground = (menuDataHelper, state = '') => {
// 	let backgroundColor;
// 	if (state !== 'sticky') {
// 		backgroundColor = 'rgba(23, 37, 42, 0.48)';
// 	} else {
// 		backgroundColor = 'white';
// 	}
// 	const mobileMenuDataHelper = menuDataHelper.withParent().withParent();
// 	mobileMenuDataHelper.setStyle('background.color', backgroundColor, {
// 		media: 'mobile',
// 		ancestor: state === 'sticky' ? 'sticky' : '',
// 	});
// };
const resetColumnOrder = ( dataHelper, state ) => {
	const wrapperStyledComponent = dataHelper.wrapperStyledComponent;
	const commonStoreOptions = {
		styledComponent: wrapperStyledComponent,
		media: 'mobile',
		ancestor: state === 'sticky' ? 'sticky' : '',
	};
	const order = dataHelper.getStyle( 'order', null, {
		...commonStoreOptions,
		styledComponent: wrapperStyledComponent,
		fromRoot: true,
	} );
	if ( order ) {
		dataHelper.setStyle( 'order', null, {
			...commonStoreOptions,
			unset: true,
		} );
	}
};

const changeColumnOrder = ( dataHelper, order, state ) => {
	const wrapperStyledComponent = dataHelper.wrapperStyledComponent;
	const storeOptions = {
		styledComponent: wrapperStyledComponent,
		media: 'mobile',
		ancestor: state === 'sticky' ? 'sticky' : '',
	};
	dataHelper.setStyle( 'order', order, storeOptions );
};

const modificationsByLayoutType = {
	[ NavLayoutsEnum.LOGO_SPACING_MENU ]: {
		[ NamesOfBlocks.LOGO ]( element, state = 'normal', dataHelper ) {
			alignLogo(
				dataHelper,
				{
					desktop: 'left',
					mobile: 'left',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
		[ NamesOfBlocks.SPACER ]( element, state = 'normal', dataHelper ) {
			const column = dataHelper.withParent();
			column.setProp( 'isHidden', true, { media: 'mobile' } );
			resetColumnOrder( dataHelper.withParent(), state );
		},
		[ NamesOfBlocks.DROPDOWN_MENU ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignMenu(
				dataHelper,
				{
					desktop: 'right',
					mobile: 'right',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
	},

	[ NavLayoutsEnum.LOGO_ABOVE_MENU ]: {
		[ NamesOfBlocks.LOGO ]( element, state = 'normal', dataHelper ) {
			alignLogo(
				dataHelper,
				{
					desktop: 'center',
					mobile: 'left',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
		[ NamesOfBlocks.DROPDOWN_MENU ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignMenu(
				dataHelper,
				{
					desktop: 'center',
					mobile: 'center',
				},
				state
			);

			//changeMobileMenuBackground(dataHelper, state);
			resetColumnOrder( dataHelper.withParent(), state );
		},
	},

	[ NavLayoutsEnum.LOGO_MENU_CUSTOM ]: {
		[ NamesOfBlocks.LOGO ]( element, state = 'normal', dataHelper ) {
			alignLogo(
				dataHelper,
				{
					desktop: 'left',
					mobile: 'left',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
		[ NamesOfBlocks.DROPDOWN_MENU ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignMenu(
				dataHelper,
				{
					desktop: 'right',
					mobile: 'right',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
		[ NamesOfBlocks.BUTTON_GROUP ](
			element,
			state = 'normal',
			dataHelper
		) {
			onAddButtonsSpacing( dataHelper, state );
			alignButtons(
				dataHelper,
				{
					desktop: 'left',
					mobile: 'center',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
	},

	[ NavLayoutsEnum.MENU_LOGO_CUSTOM ]: {
		[ NamesOfBlocks.LOGO ]( element, state = 'normal', dataHelper ) {
			alignLogo(
				dataHelper,
				{
					desktop: 'center',
					mobile: 'center',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},

		[ NamesOfBlocks.DROPDOWN_MENU ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignMenu(
				dataHelper,
				{
					desktop: 'left',
					mobile: 'left',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
		[ NamesOfBlocks.BUTTON_GROUP ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignButtons(
				dataHelper,
				{
					desktop: 'right',
					mobile: 'center',
				},
				state
			);
			resetColumnOrder( dataHelper.withParent(), state );
		},
	},

	[ NavLayoutsEnum.LOGO_CUSTOM_MENU_BELLOW ]: {
		[ NamesOfBlocks.LOGO ]( element, state = 'normal', dataHelper ) {
			alignLogo(
				dataHelper,
				{
					desktop: 'left',
					mobile: 'left',
				},
				state
			);

			changeColumnOrder( dataHelper.withParent(), 1, state );
		},
		[ NamesOfBlocks.BUTTON_GROUP ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignButtons(
				dataHelper,
				{
					desktop: 'right',
					mobile: 'center',
				},
				state
			);
			changeColumnOrder( dataHelper.withParent(), 3, state );
		},
		[ NamesOfBlocks.DROPDOWN_MENU ](
			element,
			state = 'normal',
			dataHelper
		) {
			alignMenu(
				dataHelper,
				{
					desktop: 'center',
					mobile: 'right',
				},
				state
			);

			//changeMobileMenuBackground(dataHelper, state);

			changeColumnOrder( dataHelper.withParent(), 2, state );
		},
	},
};

export { modificationsByLayoutType };
