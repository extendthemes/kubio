import { forwardRef } from '@wordpress/element';
import classNames from 'classnames';

export const NavigationBackgroundGradient = forwardRef(
	( { children, className, ...rest }, ref ) => {
		return (
			<div
				className={ classNames(
					`kubio-navigation-background-container`,
					className
				) }
				ref={ ref }
				{ ...rest }
			>
				<div className="kubio-navigation-background-container__inner">
					{ children }
				</div>
			</div>
		);
	}
);
