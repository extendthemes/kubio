import { createHigherOrderComponent } from '@wordpress/compose';

import { useMemo, useRef } from '@wordpress/element';
import { Separators as SeparatorsComponent } from '../separator';
import { getBlockSeparatorElementName } from '../../utils';
import { useKubioBlockContext } from '../../context';

const withSeparators = () => {
	return createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const { name } = ownProps;
			const { dataHelper } = useKubioBlockContext();
			const styledComponent = getBlockSeparatorElementName( name );
			const separators = dataHelper.getStyle(
				'separators',
				{},
				{
					styledComponent,
				}
			);
			const topEnabledByMedia = dataHelper.getStyleByMedia(
				'separators.top.enabled',
				false,
				{
					styledComponent,
				}
			);
			const bottomEnabledByMedia = dataHelper.getStyleByMedia(
				'separators.bottom.enabled',
				false,
				{
					styledComponent,
				}
			);
			const enabledByMedia = {
				top: topEnabledByMedia,
				bottom: bottomEnabledByMedia,
			};
			// one Separators component per block, reading the current values: a new component on each render ( the
			// memoize cache missed on the `{}` default, a new object each time, and grew on every render ) remounted the
			// separators of every block on each of its renders
			const valuesRef = useRef();
			valuesRef.current = { separators, enabledByMedia };
			const Separators = useMemo(
				() =>
					function BlockSeparators() {
						const { separators: current, enabledByMedia: enabled } =
							valuesRef.current;
						return (
							current && (
								<SeparatorsComponent
									separators={ current }
									enabledByMedia={ enabled }
								/>
							)
						);
					},
				[]
			);
			return (
				<>
					<WrappedComponent
						{ ...ownProps }
						Separators={ Separators }
					/>
				</>
			);
		},
		'withSeparators'
	);
};

export { withSeparators };
