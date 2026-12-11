import { __ } from '@wordpress/i18n';

/**
 * A section shaped skeleton: a heading ( an eyebrow line, the title, a text line ) and two columns ( text lines and a
 * button, an image ). While something loads the message is for screen readers; under the PRO section card
 * ( isBackdrop ) it only shows the place is a section placeholder, hidden from screen readers.
 *
 * @param {Object}  props
 * @param {boolean} props.isBackdrop under a card, nothing is loading
 */
const SectionSkeleton = ( { isBackdrop = false } ) => (
	<div
		className="kubio-section-skeleton"
		{ ...( isBackdrop
			? { 'aria-hidden': true }
			: { role: 'status', 'aria-live': 'polite' } ) }
	>
		{ ! isBackdrop && (
			<span className="screen-reader-text">
				{ __( 'Loading section preview', 'kubio' ) }
			</span>
		) }
		<div className="kubio-section-skeleton__inner" aria-hidden="true">
			<div className="kubio-section-skeleton__heading">
				<span className="kubio-section-skeleton__bone is-eyebrow" />
				<span className="kubio-section-skeleton__bone is-title" />
				<span className="kubio-section-skeleton__bone is-line is-short" />
			</div>
			<div className="kubio-section-skeleton__columns">
				<div className="kubio-section-skeleton__column">
					<span className="kubio-section-skeleton__bone is-line" />
					<span className="kubio-section-skeleton__bone is-line" />
					<span className="kubio-section-skeleton__bone is-line is-medium" />
					<span className="kubio-section-skeleton__bone is-button" />
				</div>
				<div className="kubio-section-skeleton__column">
					<span className="kubio-section-skeleton__bone is-image" />
				</div>
			</div>
		</div>
	</div>
);

export { SectionSkeleton };
