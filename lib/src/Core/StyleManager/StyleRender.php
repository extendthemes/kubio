<?php

namespace Kubio\Core\StyleManager;

use Kubio\Config;
use Kubio\Core\LodashBasic;
use Kubio\Core\Utils as CoreUtils;
use Kubio\Flags;

use function array_merge;
use function count;
use function is_array;
use function is_string;
use function str_contains;
use function str_replace;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

#[\AllowDynamicProperties]
class ElementStyleStateRender {

	private $name;
	private $style;

	public function __construct( $name, $style ) {
		$this->name  = $name;
		$this->style = $style;
	}

	public function toCss( $options = null ) {
		$context = array_merge( $options, array( 'state' => $this->name ) );
		return StyleParser::getInstance()->transform(
			LodashBasic::omit( (array) $this->style, 'ancestor' ),
			$context
		);
	}
}
#[\AllowDynamicProperties]
class ElementStyleMediaRender {

	const DEFAULT_STATE = 'normal';
	private $name;
	private $style;
	private $byState            = array();
	private $desktopMediaRender = null;

	public function __construct( $mediaName, $mediaStyle, $desktopMediaRender = null ) {
		$this->name               = $mediaName;
		$this->style              = $mediaStyle;
		$this->desktopMediaRender = $desktopMediaRender;

		if ( $desktopMediaRender ) {
			$ownStyle   = $mediaStyle;
			$mediaStyle = LodashBasic::mergeSkipSeqArray( array(), $desktopMediaRender->style, $mediaStyle );
			$mediaStyle = static::withDesktopLayers( $mediaStyle, $desktopMediaRender->style, $ownStyle );
		}

		$defaultStyle = LodashBasic::get(
			$mediaStyle,
			array( self::DEFAULT_STATE ),
			array()
		);

		if ( $mediaStyle ) {
			foreach ( $mediaStyle as $stateName => $stateStyle ) {
				$mergedStyle =
					$stateName === self::DEFAULT_STATE
						? $stateStyle
						: LodashBasic::mergeStyles( array(), $defaultStyle, $stateStyle );
				if ( is_array( $mergedStyle ) && count( $mergedStyle ) ) {
					$this->byState[ $stateName ] = new ElementStyleStateRender(
						$stateName,
						$mergedStyle
					);
				}
			}
		}
	}

	/**
	 * A background's layers are the desktop's on every device: a device keeps its own main background
	 * (image[0], merged over the desktop's field by field) and takes the desktop's layers (image[1..]). Merged as a
	 * sequential array, a device's list replaced the desktop's whole: one written there when a layer's field changed kept
	 * a layer the desktop later deleted, one holding only its main image (its position moved there) dropped every layer.
	 * Its type stays its own (None, a video: no layers drawn). Twin of withDesktopLayers in core/src/utils/merge.js.
	 */
	public static function withDesktopLayers( $merged, $desktop, $own ) {
		if ( ! is_array( $merged ) ) {
			return $merged;
		}
		foreach ( $merged as $state => $style ) {
			$desktopList = LodashBasic::get( $desktop, array( $state, 'background', 'image' ) );
			$ownList     = LodashBasic::get( $own, array( $state, 'background', 'image' ) );
			// a device without a list of its own has the desktop's already
			if ( ! is_array( $desktopList ) || ! is_array( $ownList ) ) {
				continue;
			}
			$desktopList = array_values( $desktopList );
			$ownList     = array_values( $ownList );
			$main        = isset( $desktopList[0] ) && is_array( $desktopList[0] ) ? $desktopList[0] : array();
			if ( isset( $ownList[0] ) && is_array( $ownList[0] ) ) {
				$main = LodashBasic::merge( $main, $ownList[0] );
			}
			$list = array_slice( $desktopList, 1 );
			// the main background keeps its place (an empty one too: the layers stay layers)
			if ( isset( $desktopList[0] ) || isset( $ownList[0] ) ) {
				array_unshift( $list, $main );
			}
			$merged[ $state ]['background']['image'] = $list;
		}
		return $merged;
	}

	public function toCss( $options = null ) {
		$result = array();

		$result[ self::DEFAULT_STATE ] = isset(
			$this->byState[ self::DEFAULT_STATE ]
		)
			? $this->byState[ self::DEFAULT_STATE ]->toCss( $options )
			: array();

		foreach ( $this->byState as $stateName => $stateStyle ) {
			if ( $stateName !== self::DEFAULT_STATE ) {
				$stateCss = $stateStyle->toCss( $options );
				if ( $stateCss ) {
					$result[ $stateName ] = LodashBasic::diff(
						$stateCss,
						$result[ self::DEFAULT_STATE ]
					);
				}
			}
		}
		return $result;
	}
}
#[\AllowDynamicProperties]
class ElementStyleRender {

	private $byMedias = array();
	private $name;

	private function getOrderedKeys( $byMedias ) {
		return LodashBasic::uniq( LodashBasic::concat( array( 'desktop' ), array_keys( $byMedias ) ) );
	}

	public function __construct( $name, $style ) {
		$this->name         = $name;
		$byOrderedMedias    = $this->getOrderedKeys( $style );
		$desktopMediaRender = null;
		foreach ( $byOrderedMedias as $mediaName ) {
			$mediaStyle = $style[ $mediaName ];

			$this->byMedias[ $mediaName ] = new ElementStyleMediaRender(
				$mediaName,
				$mediaStyle,
				$desktopMediaRender
			);

			if ( $mediaName == 'desktop' ) {
				$desktopMediaRender = $this->byMedias[ $mediaName ];
			}
		}
	}

	public function toCss( $options = null ) {
		$result          = array();
		$byOrderedMedias = $this->getOrderedKeys( $this->byMedias );
		foreach ( $byOrderedMedias as $mediaName ) {
			$mediaStyle           = $this->byMedias[ $mediaName ];
			$result[ $mediaName ] = $mediaStyle->toCss( $options );

			if ( $mediaName !== 'desktop' ) {
				$result[ $mediaName ] = LodashBasic::diff( $result[ $mediaName ], $result['desktop'] );
			}
		}
		return $result;
	}
}
#[\AllowDynamicProperties]
class AncestorStyleRender {

	private $name;
	private $elementsByName = array();

	public function __construct( $name, $style ) {
		$this->name = $name;
		foreach ( $style as $elementName => $elementStyle ) {
			$this->elementsByName[ $elementName ] = new ElementStyleRender(
				$elementName,
				$elementStyle
			);
		}
	}

	public function toCss( $options ) {
		$result          = array();
		$allowedElements = $options['allowedElements'];
		foreach ( $allowedElements as $elementName ) {
			$elementStyle = LodashBasic::get(
				$this->elementsByName,
				$elementName,
				false
			);
			if ( $elementStyle ) {
				$result[ $elementName ] = $elementStyle->toCss(
					LodashBasic::merge(
						$options,
						array(
							'styledElement' => $elementName,
						)
					)
				);
			}
		}
		return $result;
	}
}
#[\AllowDynamicProperties]
class AncestorsStyleContext {

	public $allowedElements = array();
	public $model           = array();
	public $htmlSupport     = true;

	public function __construct( $model, $allowedElements, $htmlSupport = true ) {
		$this->model           = $model;
		$this->allowedElements = $allowedElements;
		$this->htmlSupport     = $htmlSupport;
	}
}
#[\AllowDynamicProperties]
class AncestorsStyleRender {

	private $ancestorsByName = array();
	private $context         = array();

	private function getOrderedAncestors( $ancestors ) {
		return LodashBasic::uniq( LodashBasic::concat( array( 'default' ), array_keys( $ancestors ) ) );
	}

	public function __construct( $style, $context = array() ) {
		$this->context     = $context;
		$ancestor          = LodashBasic::get( $style, 'ancestor', array() );
		$ancestors         = LodashBasic::merge(
			array( 'default' => LodashBasic::omit( $style, 'ancestor' ) ),
			$ancestor
		);
		$ordered_ancestors = $this->getOrderedAncestors( $ancestors );

		$defaultNormalizedStyle = array();
		foreach ( $ordered_ancestors as $ancestorName ) {
			$ancestorStyle = $ancestors[ $ancestorName ];
			$normalized    = Utils::normalizeStyle(
				$ancestorStyle,
				array(
					'allowedElements' => $context->allowedElements,
				)
			);

			if ( $ancestorName !== 'default' ) {
				$normalized = $this->mergeDefaultUnderAncestor( $defaultNormalizedStyle, $normalized );
			} else {
				$defaultNormalizedStyle = $normalized;
			}

			$this->ancestorsByName[ $ancestorName ] = new AncestorStyleRender(
				$ancestorName,
				$normalized
			);
		}
	}

	/**
	 * Merges the default ( normal ) style under an ancestor ( sticky ) style, per element and media.
	 *
	 * The default style comes in with every device already holding the desktop values ( DataHelper::addState ),
	 * so a device is merged as: default device < ancestor desktop < ancestor device. A sticky desktop value
	 * then wins over a normal tablet value, like the CSS selectors do in the editor canvas.
	 *
	 * @param array $defaultStyle  normalized default style, by element and media.
	 * @param array $ancestorStyle normalized ancestor style, by element and media.
	 * @return array
	 */
	private function mergeDefaultUnderAncestor( $defaultStyle, $ancestorStyle ) {
		$merged = array();
		foreach ( array_unique( array_merge( array_keys( (array) $defaultStyle ), array_keys( (array) $ancestorStyle ) ) ) as $elementName ) {
			$defaultElement  = LodashBasic::get( $defaultStyle, array( $elementName ), array() );
			$ancestorElement = LodashBasic::get( $ancestorStyle, array( $elementName ), array() );
			$ancestorDesktop = LodashBasic::get( $ancestorElement, array( 'desktop' ), array() );
			foreach ( array_unique( array_merge( array_keys( (array) $defaultElement ), array_keys( (array) $ancestorElement ) ) ) as $mediaName ) {
				$mediaStyle = LodashBasic::get( $defaultElement, array( $mediaName ), array() );
				if ( $mediaName !== 'desktop' ) {
					$mediaStyle = LodashBasic::mergeSkipSeqArray( $mediaStyle, $ancestorDesktop );
				}
				$merged[ $elementName ][ $mediaName ] = LodashBasic::mergeSkipSeqArray(
					$mediaStyle,
					LodashBasic::get( $ancestorElement, array( $mediaName ), array() )
				);
			}
		}

		return $merged;
	}

	public function toCss( $composeSelector = null, $styleType = 'shared' ) {
		$result = array();

		$ordered_ancestors = $this->getOrderedAncestors( $this->ancestorsByName );

		foreach ( $ordered_ancestors as $ancestorName ) {
			$ancestorStyle           = $this->ancestorsByName[ $ancestorName ];
			$result[ $ancestorName ] = $ancestorStyle->toCss(
				LodashBasic::merge( (array) $this->context, array( 'styleType' => $styleType ) )
			);
			if ( $ancestorName !== 'default' ) {
				$result[ $ancestorName ] = LodashBasic::diff( $result[ $ancestorName ], $result['default'] );
			}
		}

		$mapped = array();
		foreach ( $result as $ancestorName => $ancestorStyle ) {
			foreach ( $ancestorStyle as $elementName => $elementStyleByMedia ) {
				foreach ( $elementStyleByMedia as $media => $elementMediaStyle ) {
					foreach (
						$elementMediaStyle
						as $elementStateName => $elementStateStyle
					) {

						if ( $elementStateName === 'visited' ) {
							continue;
						}

						$selectors = $composeSelector(
							$ancestorName,
							$elementName,
							$elementStateName
						);
						$value     = array();
						LodashBasic::set(
							$value,
							LodashBasic::concat( array( $media ), $selectors ),
							$elementStateStyle
						);
						$mapped = LodashBasic::merge( $mapped, $value );
					}
				}
			}
		}
		return $mapped;
	}
}
#[\AllowDynamicProperties]
class BasicPropsConfig {

	public function __construct( $props ) {
		foreach ( $props as $name => $value ) {
			$this->$name = $value;
		}
	}
}
#[\AllowDynamicProperties]
class StateConfig extends BasicPropsConfig {

	public $selector             = false;
	public $stateRedirectElement = false;
}
#[\AllowDynamicProperties]
class ElementConfig extends BasicPropsConfig {

	const STATE_KEY          = '{{state}}';
	public $usePrefix        = true;
	public $useParentPrefix  = false;
	public $useWrapperPrefix = false;
	public $ancestor         = false;
	public $selector         = false;
	public $statesConfig     = array();
	public $statesById       = array();
	public $selectorPrepend  = false;
	public $prefixWithTag    = false;

	public function getSelector( $state = null ) {
		if ( $this->isSelectorPerState() ) {
			$defaultSelector = LodashBasic::get( $this->selector, 'default' );
			$elementSelector = LodashBasic::get(
				$this->selector,
				$state,
				$defaultSelector
			);
			if ( $elementSelector === null ) {
				$elementSelector = '';
			}
			$elementSelector = str_replace(
				self::STATE_KEY,
				$this->getStateConfig( $state )->selector,
				$elementSelector
			);
		} else {
			$elementSelector = $this->selector;
		}
		return $elementSelector;
	}

	public function isSelectorPerState() {
		return is_array( $this->selector );
	}

	public function getStateConfig( $state ) {
		$props = LodashBasic::merge(
			$this->statesById[ $state ],
			LodashBasic::get( $this->statesConfig, 'default', array() ),
			LodashBasic::get( $this->statesConfig, $state, array() )
		);
		return new StateConfig( $props );
	}
	public function shouldPrependAncestor( $ancestor ) {
		return $this->ancestor !== $ancestor;
	}

	public function shouldAppendStateSelector() {
		if ( $this->isSelectorPerState() ) {
			return false;
		}
		if (
			is_string( $this->selector ) &&
			str_contains( $this->selector, self::STATE_KEY )
		) {
			return false;
		}
		return true;
	}
}
#[\AllowDynamicProperties]
class StyleRender {

	public static $prefixSelectorsByType = array(
		'shared'  => '#kubio',
		'local'   => '#kubio',
		'dynamic' => 'body',
		'global'  => '',
	);

	public $prefixParents;
	protected $parser;
	protected $model                = array();
	protected $styledElementsByName = array();
	protected $styledElementsEnum   = array();

	protected $statesByElement;
	protected $statesById;

	protected $allowedElements;
	protected $htmlSupport;
	protected $baseClass;

	protected $wrapperElement;

	public $useParentPrefix = false;

	public $skipSharedStyleRender = false;

	public function __construct( $options ) {
		$this->parser          = StyleParser::getInstance();
		$this->statesById      = Config::statesById();
		$this->prefixParents   = array();
		$this->useParentPrefix = false;
		$this->htmlSupport     = true;
		$this->baseClass       = '';

		$this->loadOptions( $options );

		$this->allowedElements = LodashBasic::concat(
			array( 'default' ),
			array_keys( $this->styledElementsByName ),
			array_values( $this->styledElementsEnum )
		);
		$this->statesByElement = $this->getStatesByElement();
	}

	public function loadOptions( $options ) {
		foreach ( $options as $name => $value ) {
			if ( property_exists( $this, $name ) ) {
				$this->{$name} = $value;
			}
		}
	}

	public function getStatesByElement() {
		$statesByElement = array();
		foreach ( $this->styledElementsByName as $name => $item ) {
			$statesByElement[ $name ] = LodashBasic::get(
				$item,
				array( 'supports', Config::$statesKey ),
				array( 'normal', 'hover' )
			);
		}
		return $statesByElement;
	}

	/**
	 * A part sticking at the top stops under a stuck navigation: its Top offset plus `--kubio-sticky-navigation-height`
	 * (how far down the screen the stuck bar reaches, written by the navigation's frontend script; 0 when none is
	 * stuck). At 0 it slid under the site's fixed bar. Twin of style-manager's `underStuckNavigation`.
	 */
	public static function underStuckNavigation( $top ) {
		$own   = is_array( $top ) ? $top : array();
		$value = is_array( $top ) ? ( $top['value'] ?? null ) : $top;
		if ( $value === null || $value === '' ) {
			return $top;
		}
		$css = trim( (string) $value );
		if ( ! preg_match( '/^(calc|clamp|min|max|var|env)\(/i', $css ) && ! preg_match( '/[a-z%)]$/i', $css ) ) {
			$css .= ( isset( $own['unit'] ) && $own['unit'] !== '' ) ? $own['unit'] : 'px';
		}
		return array_merge(
			$own,
			array(
				'value' => "calc(var(--kubio-sticky-navigation-height, 0px) + {$css})",
				'unit'  => '',
			)
		);
	}

	/**
	 * A position prop's offsets into the style of the element the block places (CoreUtils::positionElementName), at
	 * each device where it is positioned (not `static`). Twin of style-manager's `Utils.withPositionStyle`.
	 */
	public static function withPositionStyle( $style, $props, $styledElementsByName ) {
		$element = CoreUtils::positionElementName( $styledElementsByName );
		if ( ! $element || ! is_array( $props ) ) {
			return $style;
		}
		foreach ( CoreUtils::positionByMedia( $props ) as $media => $position ) {
			$leaf = array();
			if ( isset( $position['type'] ) && $position['type'] !== 'static' ) {
				foreach ( array( 'top', 'right', 'bottom', 'left' ) as $side ) {
					if ( isset( $position[ $side ] ) ) {
						$leaf[ $side ] = $position[ $side ];
					}
				}
			}
			if ( ! $leaf ) {
				continue;
			}
			if ( $position['type'] === 'sticky' && isset( $leaf['top'] ) ) {
				$leaf['top'] = static::underStuckNavigation( $leaf['top'] );
			}
			$style   = is_array( $style ) ? $style : array();
			$path    = $media === 'desktop' ? array( 'descendants', $element ) : array( 'descendants', $element, 'media', $media );
			$current = LodashBasic::get( $style, $path, array() );
			LodashBasic::set( $style, $path, array_merge( is_array( $current ) ? $current : array(), $leaf ) );
		}
		return $style;
	}

	public static function normalizeData(
		$mainAttr,
		$styledElementsByName,
		$styledElementsEnum
	) {
		$model = array(
			'style'    => array(
				'local'  => LodashBasic::get( $mainAttr, '_style', array() ),
				'shared' => LodashBasic::get( $mainAttr, 'style', array() ),
			),
			'props'    => array(
				'local'  => LodashBasic::get( $mainAttr, '_props', array() ),
				'shared' => LodashBasic::get( $mainAttr, 'props', array() ),
			),
			'id'       => LodashBasic::get( $mainAttr, 'id' ),
			'styleRef' => LodashBasic::get( $mainAttr, 'styleRef' ),
		);

		foreach ( $styledElementsEnum as $elementName ) {
			if ( ! isset( $styledElementsByName[ $elementName ] ) ) {
				$styledElementsByName[ $elementName ] = array();
			}
		}

		// a block's position prop: its offsets are the style of the element it places, shared from `props`, local from
		// `_props` (its kind is a class: BlockBase::mapPropsToElementsWithDefaults)
		foreach ( array( 'shared', 'local' ) as $type ) {
			$model['style'][ $type ] = self::withPositionStyle( $model['style'][ $type ], $model['props'][ $type ], $styledElementsByName );
		}

		return array(
			'model'                => $model,
			'styledElementsByName' => $styledElementsByName,
			'styledElementsEnum'   => $styledElementsEnum,
		);
	}

	public function export( $dynamicStyle = null ) {
		$style = $this->model->style;
		$css   = array();

		foreach ( $style as $styleType => $styleValue ) {
			if (
				$styleValue &&
				! ( $this->skipSharedStyleRender && $styleType == 'shared' )
			) {
				$css[ $styleType ] = $this->convertStyleToCss(
					$styleValue,
					array(
						'styledElementsByName' => $this->styledElementsByName,
						'styleType'            => $styleType,
					)
				);
			}
		}

		if ( $dynamicStyle ) {
			$css['dynamic'] = $this->convertStyleToCss(
				self::normalizeDynamicStyle( $dynamicStyle ),
				array(
					'styledElementsByName' => $this->styledElementsByName,
					'styleType'            => 'dynamic',
				)
			);
		}

		return $css;
	}

	public function convertStyleToCss( $style, $settings ) {
		$styleType  = LodashBasic::get( $settings, 'styleType', 'shared' );
		$rootPrefix = LodashBasic::get(
			$settings,
			'prefix',
			self::$prefixSelectorsByType[ $styleType ]
		);

		$allowedElements = $this->getStyledElementsNames();

		$ancestorsStyle = new AncestorsStyleRender(
			$style,
			new AncestorsStyleContext(
				$this->model,
				$allowedElements,
				$this->htmlSupport
			)
		);

		$composeSelectorWithPrefix = function (
			$ancestor,
			$element,
			$state
		) use (
			$rootPrefix,
			$styleType
) {
			return $this->composeSelector(
				$rootPrefix,
				$styleType,
				$ancestor,
				$element,
				$state
			);
		};

		$jssByMedia = $ancestorsStyle->toCss( $composeSelectorWithPrefix, $styleType );

		$cssByMedia = array();
		foreach ( $jssByMedia as $media => $jssOnMedia ) {
			LodashBasic::set(
				$cssByMedia,
				array( $media ),
				array( self::renderJssToCss( $jssOnMedia ) )
			);
		}
		return $cssByMedia;
	}

	public function getStyledElementsNames() {
		return LodashBasic::concat( array(), array_keys( $this->styledElementsByName ) );
	}

	public function composeSelector(
		$rootPrefix,
		$styleType,
		$ancestor,
		$element,
		$state
	) {
		$elementConfig = $this->getElementData( $element );
		$selectors     = array();

		if ( $elementConfig->usePrefix ) {
			$selectors[] = $rootPrefix;
		}

		if ( $this->useParentPrefix || $elementConfig->useParentPrefix ) {
			$selectors = array_merge( $selectors, $this->prefixParents );
		}

		$ancestorSelector      =
			$ancestor === 'default' ? '' : $this->ancestorToSelector( $ancestor );
		$shouldPrependAncestor = $elementConfig->shouldPrependAncestor(
			$ancestor
		);
		if ( $ancestorSelector && $shouldPrependAncestor ) {
			$selectors[] = $ancestorSelector;
		}

		$isWrapperElement = $this->wrapperElement === $element;

		$shouldPrefixWithWrapperSelector =
			$this->wrapperElement &&
			( $elementConfig->selector || $elementConfig->useWrapperPrefix ) &&
			$elementConfig->usePrefix &&
			! $isWrapperElement;

		if ( $shouldPrefixWithWrapperSelector ) {
			$selectors[] = $this->composeElementSelector(
				$styleType,
				$ancestor,
				$this->wrapperElement
			);
		}

		$stateConfig = $elementConfig->getStateConfig( $state );

		if ( $stateConfig->stateRedirectElement ) {
			$stateElementSelector = $this->composeElementSelector(
				$styleType,
				$ancestor,
				$stateConfig->stateRedirectElement,
				$state
			);
			$selectors[]          = $stateElementSelector;

			if ( $elementConfig->shouldAppendStateSelector() ) {
				$selectors[] = '&' . $stateConfig->selector;
			}
		}

		$mainSelector = $this->composeElementSelector(
			$styleType,
			$ancestor,
			$element,
			$state
		);

		if ( $ancestorSelector && ! $shouldPrependAncestor ) {
			$mainSelector = $ancestorSelector . $mainSelector;
		}

		$selectors[] = $mainSelector;
		if (
			$elementConfig->shouldAppendStateSelector() &&
			! $stateConfig->stateRedirectElement &&
			$stateConfig->selector
		) {
			$selectors[] = '&' . $stateConfig->selector;
		}

		return $selectors;
	}

	public function getElementData( $elementName ) {
		$elementConfig = isset( $this->styledElementsByName[ $elementName ] )
			? $this->styledElementsByName[ $elementName ]
			: array();
		return new ElementConfig(
			array_merge( array( 'statesById' => $this->statesById ), $elementConfig )
		);
	}

	/**
	 * @param $styleType
	 * @param $ancestor
	 * @param $element
	 *
	 * @return bool|string
	 */
	public function composeElementSelector(
		$styleType,
		$ancestor,
		$element,
		$state = null
	) {
		$elementConfig    = $this->getElementData( $element );
		$elementSelector  = $elementConfig->getSelector( $state );
		$isWrapperElement =
			$this->wrapperElement && $this->wrapperElement === $element;

		if (
			$elementSelector === false ||
			( $isWrapperElement && $elementSelector )
		) {
			$prefixWithTag =
				$elementConfig->prefixWithTag === true
					? $elementConfig->props['tag']
					: $elementConfig->prefixWithTag;

			if ( isset( $elementConfig->props['htmlTag'] ) && $elementConfig->prefixWithTag === true ) {
				$prefixWithTag = $elementConfig->props['htmlTag'];
			}

			$composedSelector = $this->componentInstanceClass(
				$element,
				$styleType,
				true,
				$elementConfig->prefixWithTag ? $prefixWithTag : false
			);

			if ( $elementSelector ) {
				if ( $elementConfig->selectorPrepend ) {
					$composedSelector = self::composeSelectors(
						$elementSelector,
						'&' . $composedSelector
					);
				} else {
					$composedSelector = self::composeSelectors(
						$composedSelector,
						$elementSelector
					);
				}
			}

			$elementSelector = $composedSelector;
		}

		return $elementSelector;
	}

	public function componentInstanceClass(
		$name,
		$type,
		$asSelector = false,
		$tag = false
	) {
		$id = $this->model->styleRef;
		switch ( $type ) {
			case 'local':
				$id = $this->componentLocalInstanceId( $type );
				break;
		}

		$style_prefix = apply_filters(
			'kubio/element-style-class-prefix',
			'style-'
		);

		$tagPrefix = $tag ? $tag : '';
		$className = $style_prefix . $id . ( $name ? '-' . $name : '' );
		return $asSelector ? $tagPrefix . '.' . $className : $className;
	}

	public function componentLocalInstanceId( $type ) {
		return $type . '-' . $this->model->id;
	}

	/**
	 * The block's own CSS (`kubio.css`: element => rules, see CustomCss), each element's rules inside the selector Kubio's
	 * own rules for it use, with this instance's class (`style-local-<id>-<element>`): as specific as them and printed
	 * after them, so it wins; nested `&…` and `@media` reach this instance only. What can't be printed is left out.
	 *
	 * @param mixed $cssByElement
	 * @return string[]
	 */
	public function customCss( $cssByElement ) {
		$rules = array();
		if ( ! is_array( $cssByElement ) ) {
			return $rules;
		}
		$elements = $this->getStyledElementsNames();
		foreach ( $cssByElement as $element => $css ) {
			$css = CustomCss::clean( $css );
			if ( '' === $css || ! in_array( $element, $elements, true ) ) {
				continue;
			}
			$selector = '';
			foreach ( $this->composeSelector( self::$prefixSelectorsByType['local'], 'local', 'default', $element, 'normal' ) as $part ) {
				$selector = self::composeSelectors( $selector, $part );
			}
			$rules[] = $selector . '{' . $css . '}';
		}
		return $rules;
	}

	public static function renderJssToCss( $jss, $inherited_selector = '' ) {
		$result     = '';
		$nested     = array();
		$properties = array();

		$style_join = array(
			'new_line' => '',
			'tab'      => '',
		);

		if ( CoreUtils::isDebug() ) {
			$style_join = array(
				'new_line' => "\n",
				'tab'      => "\t",
			);
		}

		foreach ( $jss as $key => $value ) {
			if ( ! is_array( $value ) ) {
				$properties[] = join(
					':',
					array(
						LodashBasic::kebabCase( $key ),
						$value,
					)
				);
			} else {
				$nested[ $key ] = $value;
			}
		}

		if ( count( $properties ) ) {
			$result .=
				$inherited_selector .
				"{{$style_join['new_line']}" .
				join( ';', $properties ) . ';' .
				"{$style_join['new_line']}}{$style_join['new_line']}";
		}

		foreach ( $nested as $nested_selector => $value ) {
			$new_selector = self::composeSelectors(
				$inherited_selector,
				$nested_selector
			);
			$result      .= self::renderJssToCss( $value, $new_selector );
		}

		return $result;
	}

	public static function composeSelectors(
		$inherited_selector_str,
		$nested_selector
	) {
		$selector_parts      = array();
		$selectors           = explode( ',', $nested_selector );
		$inherited_selectors = explode( ',', $inherited_selector_str );

		foreach ( $inherited_selectors as $inherited_selector ) {
			$inherited_selector = trim( $inherited_selector, ' ' );

			foreach ( $selectors as $selector ) {
				$selector      = trim( $selector, ' ' );
				$is_compounded = strpos( $selector, '&' ) !== false;

				if ( $is_compounded ) {
					$compounded_selector = str_replace( '&', trim( $inherited_selector ), $selector );
					array_push(
						$selector_parts,
						$compounded_selector
					);
				} else {
					array_push(
						$selector_parts,
						join(
							' ',
							LodashBasic::compact( array( $inherited_selector, trim( $selector ) ) )
						)
					);
				}
			}
		}
		$selector_parts = array_map(
			function ( $part ) {
				$bodySelector = '@body';
				if ( ! str_contains( $part, $bodySelector ) ) {
					return $part;
				}
				$newRootSelector = 'body:not(.extra-1)';
				$part            = str_replace( $bodySelector, '', $part );

				//only apply the body changes to the new users to not have issues with backward compatability
				if ( Flags::getSetting( 'enableTypographyBodySelector' ) ) {
					$part = str_replace( '#kubio', $newRootSelector, $part );
				}

				return $part;
			},
			$selector_parts
		);

		return join( ',', LodashBasic::uniq( $selector_parts ) );
	}

	public static function normalizeDynamicStyle( $dynamicStyleByElements ) {
		$converted = array();
		foreach ( $dynamicStyleByElements as $elementName => $styleByMedia ) {
			$newStyle = array( 'media' => array() );
			if ( isset( $styleByMedia['desktop'] ) ) {
				$newStyle = $styleByMedia['desktop'];
			}
			foreach ( $styleByMedia as $media => $style ) {
				if ( $media !== 'desktop' ) {
					LodashBasic::set( $newStyle, array( 'media', $media ), $style );
				}
			}
			LodashBasic::set(
				$converted,
				array( 'descendants', $elementName ),
				$newStyle
			);
		}
		return $converted;
	}
	public function ancestorToSelector( $name ) {
		$selector = Config::value( array( 'ancestors', $name, 'selector' ) );
		return $selector;
	}
}
