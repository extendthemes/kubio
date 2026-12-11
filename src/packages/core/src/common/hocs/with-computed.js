import { EMPTY_OBJECT } from '@kubio/constants';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { useKubioBlockContext } from '../../context';

/**
 *
 * @param {Function} mapSelectToProps
 * @return {Function} The higher order component.
 */
const withComputedData = ( mapSelectToProps = null ) => {
	return compose(
		createHigherOrderComponent(
			( WrappedComponent ) => ( ownProps ) => {
				const { dataHelper } = useKubioBlockContext();

				const clientData = useSelect(
					( select ) =>
						select( 'core/block-editor' ).getBlock(
							dataHelper?.clientId
						),
					[ dataHelper?.clientId ]
				);

				const { computed = EMPTY_OBJECT } = ownProps;
				const mapped = mapSelectToProps
					? mapSelectToProps( dataHelper, ownProps )
					: EMPTY_OBJECT;

				const newComputed = useMemo( () => {
					const { dataHelper: _, ...nextComputed } = {
						...computed,
						...mapped,
					};

					return nextComputed;
				}, [ computed, mapped ] );

				return (
					<WrappedComponent
						{ ...ownProps }
						computed={ newComputed }
						dataHelper={ dataHelper }
						clientData={ clientData }
					/>
				);
			},
			'withComputedData'
		)
	);
};
export { withComputedData };
