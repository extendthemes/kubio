// style-manager also runs in the styles web worker: PHP loads the kubio-style-manager script with all its dependencies
// there ( kubio_print_style_manager_web_worker ). Every `@kubio/*` or `@wordpress/*` import added to this package
// becomes a script the worker loads ( `@kubio/utils` pulled in React, the components and the 2.7MB icons list: ~15s
// of the worker's load in Firefox ). Keep such imports out, or read the global at call time ( window.wp )
import {
	styleManagerInstance,
	clearManagers,
	removeManager,
	cssobj,
	updateAllStyleManagers,
} from './manager';
import { states, statesById, StatesEnum } from './states';
import * as HorizontalAlign from './props/horizontal-align';
// import * as VerticalAlign from './props/vertical-align';
import { default as Styles, BackgroundImage } from './styles';
import * as Utils from './utils';
import * as Media from './medias';
import { BlockStyleRender } from './block-style-render';
import { FlexAlign } from './core/properties/align';
import { GlobalStyleRender, renderGlobalStyle } from './global-style-render';
import CustomHeight, {
	HeightTypesEnum,
	computeStyle,
	computeHeightStyle,
	HeightTypes,
	defaultValue,
} from './props/custom-height';

const Height = {
	height: CustomHeight,
	HeightTypesEnum,
	computeStyle,
	computeHeightStyle,
	HeightTypes,
	defaultValue,
};

export * from './states/states';
export * from './style-groups';
export * from './props/custom-height';
export * from './props/horizontal-text-align';
export * from './props/horizontal-align';
export * from './props/horizontal-flex-align';
import separatorConfig from './props/separator/separator';
import * as columnWidth from './styles/column-width';

import { LayoutHelper } from './layout';
import { types, getFilteredTypes } from './types';
import { Utils as ParserUtils } from './core/utils';
import { LodashBasic } from './core/lodash-basic';
import { createWorkerPromise } from './worker';
import { isStylingDocument, whenStylesLanded } from './when-styles-landed';
import * as overlayConfig from './styles/background/overlay';

import {
	bgPatterns,
	bgPatternById,
	bgPatternLayer,
	bgPatternCss,
	bgPatternGradient,
	bgPresetGradient,
	bgGradientPresets,
} from './bg-patterns';
export * from './types/index';
export * from './dynamic-styles';
export * from './utils/custom-css';
export { getMonochromaticColors } from './utils/color';
import * as BackgroundParserUtils from './styles/background';
export { typographyConfig } from './styles';
export {
	BackgroundParserUtils,
	columnWidth,
	types,
	getFilteredTypes,
	styleManagerInstance,
	Media,
	states,
	statesById,
	StatesEnum,
	Styles,
	Utils,
	Height,
	HorizontalAlign,
	// VerticalAlign,
	LayoutHelper,
	ParserUtils,
	separatorConfig,
	overlayConfig,
	bgPatterns,
	bgPatternById,
	bgPatternLayer,
	bgPatternCss,
	bgPatternGradient,
	bgPresetGradient,
	bgGradientPresets,
	FlexAlign,
	BackgroundImage,
	LodashBasic,
	BlockStyleRender,
	GlobalStyleRender,
	renderGlobalStyle,
	clearManagers as clearStyleManagers,
	removeManager as removeStyleManager,
	createWorkerPromise,
	isStylingDocument,
	whenStylesLanded,
	cssobj,
	updateAllStyleManagers,
};
