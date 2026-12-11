import { EMPTY_OBJECT, STORE_KEY } from '@kubio/constants';
import { toolbarFactory } from '@kubio/controls';
import { isKubioEditor, useKubioBlockContext } from '@kubio/core';
import { upgradeToPro } from '@kubio/pro';
import { refreshBlockStyleRefs, transformTemplateToBlock } from '@kubio/utils';
import { useBlockProps } from '@wordpress/block-editor';
import { select as dataSelect, useDispatch, useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import NamesOfBlocks from '../../blocks-list';
import { SectionExtras } from '../component';
import { SectionSkeleton } from './skeleton';

// the section's screenshot: an https image ( a block attribute, anyone who edits can write it )
const getSafeImageURL = ( url ) =>
	typeof url === 'string' && /^https:\/\//i.test( url ) ? url : '';

// the cloud pattern of the placeholder ( the Kubio Library data, loaded in the Kubio editor ): its screenshot for the
// placeholders saved before the screenshot was kept in their attributes, its content for Convert to blocks ( PRO )
const usePlaceholderPattern = ( id ) =>
	useSelect(
		( select ) => {
			const { getSettings } = select( STORE_KEY ) || EMPTY_OBJECT;
			if ( ! id || ! getSettings ) {
				return null;
			}

			return (
				getSettings().__experimentalBlockPatterns?.find(
					( pattern ) => pattern.cloudPresetId === id
				) || null
			);
		},
		[ id ]
	);

// the card: the section's screenshot on the left, a title, a message and one button on the right. No section HTML,
// CSS or scripts: nothing is loaded from our servers but the screenshot
const PlaceholderCard = ( {
	screenshot,
	title,
	text,
	details,
	features,
	buttonLabel,
	onClick,
} ) => {
	return (
		<div className="kubio-section-placeholder-card">
			<div className="kubio-section-placeholder-card__image">
				{ screenshot ? (
					<img src={ screenshot } alt="" loading="lazy" />
				) : (
					<span className="kubio-section-placeholder-card__no-image" />
				) }
			</div>
			<div className="kubio-section-placeholder-card__content">
				<span className="kubio-section-placeholder-card__chip">
					{ __( 'PRO', 'kubio' ) }
				</span>
				<h3 className="kubio-section-placeholder-card__title">
					{ title }
				</h3>
				<p className="kubio-section-placeholder-card__text">{ text }</p>
				{ details && (
					<p className="kubio-section-placeholder-card__details">
						{ details }
					</p>
				) }
				{ !! features?.length && (
					<ul className="kubio-section-placeholder-card__features">
						{ features.map( ( feature ) => (
							<li key={ feature }>{ feature }</li>
						) ) }
					</ul>
				) }
				<button
					type="button"
					className="kubio-section-placeholder-card__button"
					onClick={ onClick }
				>
					{ buttonLabel }
				</button>
			</div>
		</div>
	);
};

let PlaceholderCardContent = () => null;

// the free version: the section is part of Kubio PRO, upgrade to use it
PlaceholderCardContent = ( { screenshot } ) => (
	<PlaceholderCard
		screenshot={ screenshot }
		title={ __( 'The current section is part of Kubio PRO.', 'kubio' ) }
		text={ __(
			'To be able to use it in your website, please upgrade to PRO.',
			'kubio'
		) }
		details={ __(
			'Only a placeholder: it never shows on your live site. Kubio PRO also brings:',
			'kubio'
		) }
		features={ [
			__( '170+ predesigned sections and 25+ header designs', 'kubio' ),
			__(
				'Slider, Carousel, Counter, Flip box and Pricing table blocks',
				'kubio'
			),
			__( '9 icon libraries', 'kubio' ),
		] }
		buttonLabel={ __( 'Upgrade to PRO', 'kubio' ) }
		onClick={ () => upgradeToPro() }
	/>
);


export const PlaceholderToolbar = toolbarFactory( () => null );

export const SectionPlaceholder = ( {
	attributes,
	clientId,
	name: blockName,
} ) => {
	const { placeholderId, screenshot: savedScreenshot } =
		attributes.attrs || EMPTY_OBJECT;

	const blockProps = useBlockProps( {
		'data-is-section-placeholder': true,
		'data-kubio': blockName,
	} );

	const pattern = usePlaceholderPattern( placeholderId );
	const screenshot = getSafeImageURL(
		savedScreenshot || pattern?.screenshot
	);

	const { dataHelper } = useKubioBlockContext();

	return (
		<div { ...blockProps }>
			{ /* the section skeleton under the card: the place is a section placeholder */ }
			<div className="kubio-section-placeholder">
				<SectionSkeleton isBackdrop />
				<PlaceholderCardContent
					screenshot={ screenshot }
					pattern={ pattern }
					clientId={ clientId }
				/>
			</div>
			<SectionExtras dataHelper={ dataHelper } />
		</div>
	);
};
