import { dispatch, select as globalSelect, useSelect } from '@wordpress/data';
import domReady from '@wordpress/dom-ready';
import { useCallback } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { get } from 'lodash';

// the width a narrow desktop canvas is laid out at ( Settings > Editor Settings > Canvas ), from the start of the
// desktop styles ( 1024px, style-manager types.json ) to a full HD screen
export const CANVAS_DESKTOP_WIDTH_DEFAULT = 1400;
export const CANVAS_DESKTOP_WIDTH_MIN = 1024;
export const CANVAS_DESKTOP_WIDTH_MAX = 1920;

domReady( () => {
	// open the block settings when a block is selected: on for the sites that had Kubio, off for the new ones ( PHP )
	const defaultBlockSettingsOnSelect = get(
		window.kubioUtilsData,
		'defaultBlockSettingsOnSelect',
		true
	);

	dispatch( 'core/preferences' ).setDefaults( 'kubio/editor-options', {
		kubioShowBlockSettingsOnSelect: defaultBlockSettingsOnSelect,
		kubioEditPostContentInTemplates: false,
		kubioFitCanvasToScreen: true,
		kubioCanvasDesktopWidth: CANVAS_DESKTOP_WIDTH_DEFAULT,
		kubioNaturalDrag: false,
	} );
} );

export const getKubioEditorOptions = ( option ) => {
	return globalSelect( 'core/preferences' ).get(
		'kubio/editor-options',
		option
	);
};

export const setKubioEditorOptions = ( option, value ) => {
	const { set } = dispatch( 'core/preferences' );
	set( 'kubio/editor-options', option, value );
};

/**
 * Settings > Editor Settings: the block settings open when a block is selected ( instead of the page structure ).
 *
 * @return {Array} [ isOn, setIsOn ]
 */
export const useShowBlockSettingsOnSelect = () => {
	const isOn = useSelect(
		( select ) =>
			!! select( 'core/preferences' ).get(
				'kubio/editor-options',
				'kubioShowBlockSettingsOnSelect'
			),
		[]
	);

	const setIsOn = useCallback(
		( value ) =>
			setKubioEditorOptions( 'kubioShowBlockSettingsOnSelect', value ),
		[]
	);

	return [ isOn, setIsOn ];
};

/**
 * Settings > Editor Settings: the post content can be edited in the templates of the posts ( single, archive ),
 * not only on pages.
 *
 * @return {Array} [ isOn, setIsOn ]
 */
export const useEditPostContentInTemplates = () => {
	const isOn = useSelect(
		( select ) =>
			!! select( 'core/preferences' ).get(
				'kubio/editor-options',
				'kubioEditPostContentInTemplates'
			),
		[]
	);

	const setIsOn = useCallback(
		( value ) =>
			setKubioEditorOptions( 'kubioEditPostContentInTemplates', value ),
		[]
	);

	return [ isOn, setIsOn ];
};

/**
 * Settings > Editor Settings > Canvas: on a screen too narrow for the desktop layout ( under 1024px left for the
 * canvas ), the desktop canvas is laid out at the desktop width and scaled down to fit, instead of showing the tablet
 * styles.
 *
 * @return {Array} [ isOn, setIsOn ]
 */
export const useFitCanvasToScreen = () => {
	const isOn = useSelect(
		( select ) =>
			!! select( 'core/preferences' ).get(
				'kubio/editor-options',
				'kubioFitCanvasToScreen'
			),
		[]
	);

	const setIsOn = useCallback(
		( value ) => setKubioEditorOptions( 'kubioFitCanvasToScreen', value ),
		[]
	);

	return [ isOn, setIsOn ];
};

/**
 * Settings > Editor Settings > Canvas: the width the desktop canvas is laid out at when it is scaled to fit the window.
 *
 * @return {Array} [ width, setWidth ]
 */
export const useCanvasDesktopWidth = () => {
	const width = useSelect(
		( select ) =>
			select( 'core/preferences' ).get(
				'kubio/editor-options',
				'kubioCanvasDesktopWidth'
			),
		[]
	);

	const setWidth = useCallback(
		( value ) => setKubioEditorOptions( 'kubioCanvasDesktopWidth', value ),
		[]
	);

	const parsed = parseInt( width, 10 );
	return [
		Number.isNaN( parsed )
			? CANVAS_DESKTOP_WIDTH_DEFAULT
			: Math.min(
					CANVAS_DESKTOP_WIDTH_MAX,
					Math.max( CANVAS_DESKTOP_WIDTH_MIN, parsed )
			  ),
		setWidth,
	];
};

/**
 * Settings > Editor Settings > Canvas: a selected block is dragged by itself and follows the pointer ( the WP 7.2 block
 * drag ). Off, Kubio's drag: the blocks move with the drag handle in their toolbar.
 *
 * @return {Array} [ isOn, setIsOn ]
 */
export const useNaturalDrag = () => {
	const isOn = useSelect(
		( select ) =>
			!! select( 'core/preferences' ).get(
				'kubio/editor-options',
				'kubioNaturalDrag'
			),
		[]
	);

	const setIsOn = useCallback(
		( value ) => setKubioEditorOptions( 'kubioNaturalDrag', value ),
		[]
	);

	return [ isOn, setIsOn ];
};

/**
 * The post content shows rendered ( a preview, not editable ): on the posts and the other post types, unless the post
 * content edit in templates is on. The `kubio.showRenderedPostContent` filter has the last word ( e.g. WooCommerce ).
 *
 * @param {string}        postType The post type in the block context
 * @param {number|string} postId   The post id in the block context
 * @return {boolean} Whether the post content shows rendered
 */
export const useShowRenderedPostContent = ( postType, postId ) => {
	const [ canEditInTemplates ] = useEditPostContentInTemplates();

	return applyFilters(
		'kubio.showRenderedPostContent',
		postType !== 'page' && ! canEditInTemplates,
		postType,
		postId
	);
};
