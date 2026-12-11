import { ControlNotice } from '@kubio/controls';
import { useOpenSectionTemplateGallery } from '@kubio/utils';
// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
import { __kubioClassicThemeCreateTemplateModal as ClassicThemeCreateTemplateModal } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { Fragment, useRef, useState } from '@wordpress/element';
import { sprintf, __ } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';
import classnames from 'classnames';
import _ from 'lodash';
import {
	INSERTER_TYPES_BY_AREA,
	LABEL_BY_TEMPLATE_PART_AREA,
	TEMPLATE_PARTS_AREAS,
} from '../constants';

const STORE_KEY = 'kubio/edit-site';
const PlaceholderSectionListArea = ( {
	name: templatePartName = '',
	area,
} ) => {
	const ref = useRef();

	const { setOpenInserter } = useDispatch( STORE_KEY );

	const openedInserter = useSelect(
		( select ) => select( STORE_KEY ).getOpenedInserter(),
		[]
	);

	// the header / footer design picked in the Kubio Library: the page uses the theme template, so a Kubio template is
	// created for it first ( this page or all pages, the modal asks )
	const openTemplateGallery = useOpenSectionTemplateGallery();
	const [ newTemplateBlocks, setNewTemplateBlocks ] = useState( null );
	const chooseDesign = () => {
		openTemplateGallery( {
			area,
			action: { type: 'none' },
			after: setNewTemplateBlocks,
		} );
	};

	const label = LABEL_BY_TEMPLATE_PART_AREA[ area ];

	const buttonStyling = ( name, extraClasses = [] ) => {
		if ( area === TEMPLATE_PARTS_AREAS.HEADER ) {
			return [ 'btn-primary', 'header-button' ]
				.concat( extraClasses )
				.join( ' ' );
		}

		return [ 'btn-primary' ].concat( extraClasses ).join( ' ' );
	};

	const buttonContent = () => {
		switch ( area ) {
			case TEMPLATE_PARTS_AREAS.HEADER:
				return __( 'Choose header design', 'kubio' );
			case TEMPLATE_PARTS_AREAS.FOOTER:
				return __( 'Choose footer design', 'kubio' );
			case TEMPLATE_PARTS_AREAS.SIDEBAR:
				return __( 'Add section', 'kubio' );
			default:
				return __( 'Add predesigned section', 'kubio' );
		}
	};

	const addSection = async ( sectionArea = area ) => {
		const patternInserterType = _.get(
			INSERTER_TYPES_BY_AREA,
			sectionArea,
			INSERTER_TYPES_BY_AREA[ TEMPLATE_PARTS_AREAS.CONTENT ]
		);

		const nextOpenedInserter = `pattern-inserter/${ patternInserterType }`;

		if ( openedInserter !== nextOpenedInserter ) {
			await setOpenInserter( false, null );
		}

		setOpenInserter( nextOpenedInserter, area );
	};
	function addContentSection() {
		addSection( TEMPLATE_PARTS_AREAS.CONTENT );
	}

	const containerClasses = [
		'kubio-full-section',
		'kubio-full-section--placeholder',
	];

	const labelLowercase = label?.toLowerCase();

	return (
		<Fragment>
			<div ref={ ref } className={ containerClasses.join( ' ' ) }>
				<div className={ 'kubio-subsidebar-container' }>
					<div
						className={ classnames(
							'components-panel__header',
							'interface-complementary-area-header',
							'kubio-subsidebar-title',
							'kubio-subsidebar-title-header'
						) }
						tabIndex={ -1 }
					>
						<div className={ 'kubio-sidebar-title-text' }>
							{ label }
						</div>
						<div className="dummy-column" />

						<div className="section-list-header-buttons-holder">
							<Button
								isSmall
								icon={ plus }
								className={ 'section-icon-container' }
								onClick={ addContentSection }
								showTooltip
								tooltipPosition={ 'top left' }
								label={ __( 'Add block/section', 'kubio' ) }
							/>
						</div>
					</div>
				</div>
				<ControlNotice
					content={ sprintf(
						// translators: %1$s, %2$s: the area name ( header / footer )
						__(
							'The current page uses the theme %1$s. Use the button below to replace it with a Kubio %2$s',
							'kubio'
						),
						labelLowercase,
						labelLowercase
					) }
				/>
				<Button
					isPrimary
					onClick={ chooseDesign }
					className={ buttonStyling( templatePartName, [
						'kubio-button-add-blocks',
					] ) }
				>
					<span
						className={ classnames(
							'kubio-header-section-main-button',
							{
								'header-button':
									templatePartName ===
									TEMPLATE_PARTS_AREAS.HEADER,
							}
						) }
					>
						{ buttonContent( templatePartName ) }
					</span>
				</Button>
				{ newTemplateBlocks && (
					<ClassicThemeCreateTemplateModal
						area={ area }
						innerBlocks={ newTemplateBlocks }
						onClose={ () => setNewTemplateBlocks( null ) }
					/>
				) }
			</div>
		</Fragment>
	);
};

export { PlaceholderSectionListArea };
