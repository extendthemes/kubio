import { __ } from '@wordpress/i18n';

export const DEFAULT_LIST_DISPLAY = 'default';
export const ODD_EVEN_LIST = 'odd-even';
export const DEFAULT_ITEM_TEMPLATE_SLUG = 'default';
export const ODD_ITEM_TEMPLATE_SLUG = 'odd';
export const EVEN_ITEM_TEMPLATE_SLUG = 'even';

export const POST_ITEM_TEMPLATE_LABELS = {
	default: __( 'Default', 'kubio' ),
	// translators: a post item template for the odd-numbered posts in a list ( 1st, 3rd, 5th... ), as opposed to even; odd / even parity, not "strange"
	odd: __( 'Odd', 'kubio' ),
	// translators: a post item template for the even-numbered posts in a list ( 2nd, 4th, 6th... ), as opposed to odd; even / odd parity, not "also" or "equal"
	even: __( 'Even', 'kubio' ),
};
