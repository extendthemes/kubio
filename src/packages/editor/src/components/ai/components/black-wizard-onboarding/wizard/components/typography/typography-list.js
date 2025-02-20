import { TypographyItem } from './typography-item';

const TypographyList = ( { typographyList, onClick, activeTypography } ) => {
	return (
		<div className="kubio-black-wizard-onboarding__typography__list">
			{ typographyList.map( ( typography, index ) => {
				return (
					<TypographyItem
						key={ index }
						typography={ typography }
						onClick={ onClick }
						activeTypography={ activeTypography }
					/>
				);
			} ) }
		</div>
	);
};

export { TypographyList };
