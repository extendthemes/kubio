import { hasKubioSupport } from '@kubio/utils';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	createContext,
	memo,
	useContext,
	useLayoutEffect,
	useMemo,
} from '@wordpress/element';
import { doAction } from '@wordpress/hooks';
import { useActiveMedia, useKubioDataHelper } from '../hooks';
import {
	DataHelperDefaultOptionsContext,
	useDataHelperDefaultOptionsContext,
} from './data-helper-default-options-context';

/**
 * @typedef {import('../data-wrapper/access').ColibriHelper} ColibriHelper
 */

/**
 * @typedef {Object} KubioBlockContextValue
 * @property {ColibriHelper|null} dataHelper - Kubio data helper
 */

/** @type {KubioBlockContextValue} */
const defaultValue = {
	dataHelper: null,
};

/** @type {import('react').Context<KubioBlockContextValue>} */
const KubioBlockContext = createContext( defaultValue );

/**
 * Custom hook to access the KubioBlockContext.
 *
 * @return {KubioBlockContextValue} The Kubio data helper from context.
 */
const useKubioBlockContext = () => {
	return useContext( KubioBlockContext );
};

const KubioBlockContextProvider = ( { WrappedComponent, ...props } ) => {
	const { dataHelper: parentHelper } = useKubioBlockContext();

	const optionsOverwrite = useMemo(
		() => ( { parentDataHelper: () => parentHelper } ),
		[ parentHelper ]
	);
	const value = useKubioDataHelper( props, optionsOverwrite );

	useLayoutEffect( () => {
		return () => doAction( 'kubio.block-removed', props.clientId );
	}, [ props.clientId ] );

	return (
		<KubioBlockContext.Provider value={ value }>
			<WrappedComponent { ...props } />
		</KubioBlockContext.Provider>
	);
};

const withKubioBlockContext = createHigherOrderComponent(
	( WrappedComponent ) => {
		return ( props ) => {
			const { clientId, name } = props;
			const hasSupport = useSelect(
				( select ) => {
					if ( name ) {
						return hasKubioSupport( name );
					}

					if ( ! clientId ) {
						return false;
					}

					const block =
						select( 'core/block-editor' ).getBlock( clientId );

					return hasKubioSupport( block?.name );
				},
				[ clientId, name ]
			);

			if ( ! hasSupport ) {
				return (
					<KubioBlockContext.Provider value={ defaultValue }>
						<WrappedComponent { ...props } />
					</KubioBlockContext.Provider>
				);
			}

			return (
				<KubioBlockContextProvider
					{ ...props }
					WrappedComponent={ WrappedComponent }
				/>
			);
		};
	},
	'withKubioBlockContext'
);

const DataHelperDefaultOptionsContextProvider = ( {
	WrappedComponent,
	...props
} ) => {
	const media = useActiveMedia();
	// the same object while the media is the same: a new one made a new context value on each render, so the block's
	// data helper was made again and the whole block rendered again
	const overwrite = useMemo( () => {
		return {
			defaultOptions: {
				media,
			},
		};
	}, [ media ] );
	const defaultsValue = useDataHelperDefaultOptionsContext( overwrite );
	return (
		<DataHelperDefaultOptionsContext.Provider value={ defaultsValue }>
			<WrappedComponent { ...props } />
		</DataHelperDefaultOptionsContext.Provider>
	);
};

const withHelperDefaultOptions = createHigherOrderComponent(
	( WrappedComponent ) => {
		// the block under the provider renders again only when its props change: the provider renders again with the
		// store ( useActiveMedia ), e.g. when the block list switches the async mode of the blocks it sees on load, and
		// the whole block rendered again with it
		const PureWrappedComponent = memo( WrappedComponent );

		return ( props ) => {
			if ( ! hasKubioSupport( props.name ) ) {
				return <WrappedComponent { ...props } />;
			}

			return (
				<DataHelperDefaultOptionsContextProvider
					{ ...props }
					WrappedComponent={ PureWrappedComponent }
				/>
			);
		};
	},
	'withHelperDefaultOptions'
);

export {
	KubioBlockContext,
	useKubioBlockContext,
	withHelperDefaultOptions,
	withKubioBlockContext,
};
