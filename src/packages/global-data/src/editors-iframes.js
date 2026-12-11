import {
	createContext,
	useContext,
	useEffect,
	useState,
} from '@wordpress/element';
import { addAction, removeAction } from '@wordpress/hooks';

const styleEditorIframesContext = createContext( [ window ] );

export const useStyleEditorIframes = () =>
	useContext( styleEditorIframesContext );

export const StyleEditorIframesContextProvider = ( { children } ) => {
	const [ iframes, setIFrames ] = useState( [ window ] );

	useEffect( () => {
		addAction(
			'kubio.blocks-frame-added',
			'kubio.blocks-frame-added/kubio-global-data',
			( win ) => {
				setIFrames( ( prev ) => {
					if ( prev.includes( win ) ) {
						return prev;
					}
					return [ ...prev, win ];
				} );
			}
		);

		addAction(
			'kubio.blocks-frame-removed',
			'kubio.blocks-frame-removed/kubio-global-data',
			( win ) => {
				setIFrames( ( prev ) => {
					if ( ! prev.includes( win ) ) {
						return prev;
					}
					return prev.filter( ( item ) => item !== win );
				} );
			}
		);

		const intervalId = setInterval( () => {
			setIFrames( ( prev ) => {
				const withoutZombie = prev.filter(
					( win ) => !! win.frameElement
				);
				if ( withoutZombie.length === prev.length ) {
					return prev;
				}
				return withoutZombie;
			} );
		}, 15000 );

		return () => {
			removeAction(
				'kubio.blocks-frame-added',
				'kubio.blocks-frame-added/kubio-global-data'
			);
			removeAction(
				'kubio.blocks-frame-removed',
				'kubio.blocks-frame-removed/kubio-global-data'
			);
			clearInterval( intervalId );
		};
	}, [] );

	return (
		<styleEditorIframesContext.Provider value={ iframes }>
			{ children }
		</styleEditorIframesContext.Provider>
	);
};
