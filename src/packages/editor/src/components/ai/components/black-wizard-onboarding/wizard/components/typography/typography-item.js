import clsx from 'clsx';
import _ from 'lodash';

const TypographyItem = ( { typography, onClick, activeTypography } ) => {
	const bodyTypographyHolders = activeTypography;
	const preset = typography;
	const headingFamily = preset.h1.family;
	const headingStyle = {
		fontFamily: headingFamily,
	};
	const paragraphFamily = preset.p.family;

	const paragraphStyle = {
		fontFamily: paragraphFamily,
	};

	const currentHeadingFamily = _.get( bodyTypographyHolders, 'h1.family' );
	const currentParagraphFamily = _.get( bodyTypographyHolders, 'p.family' );

	const isActive =
		currentHeadingFamily === headingFamily &&
		currentParagraphFamily === paragraphFamily;
	return (
		<div
			className={ clsx(
				'kubio-black-wizard-onboarding__typography__item',
				{
					'kubio-black-wizard-onboarding__typography__item--active':
						isActive,
				}
			) }
			onClick={ () => {
				onClick( typography );
			} }
			aria-hidden="true"
		>
			<div className="kubio-black-wizard-onboarding__typography__item__background">
				<div className="kubio-black-wizard-onboarding__typography__item__inner">
					<span style={ headingStyle }>Aa</span>
					<span style={ paragraphStyle }>Bb</span>
				</div>
			</div>
		</div>
	);
};

export { TypographyItem };
