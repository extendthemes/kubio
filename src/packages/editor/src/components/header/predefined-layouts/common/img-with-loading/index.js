import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { ImgPlaceholder } from './img-placeholder';
import classnames from 'classnames';
import _ from 'lodash';

const ImgWithLoading = ( {
	src,
	uniqueId,
	showAnimationAtLoad,
	addImageType = true,
	onLoad = _.noop,
	...props
} ) => {
	const [ showPlaceholder, setShowPlaceholder ] = useState( true );
	const imgRef = useRef();
	const imgObjectRef = useRef();
	const imgLoadedCallbackCalledRef = useRef( false );
	const counterTimeoutRef = useRef();
	const timeoutHasRanRef = useRef( false );
	const imgHasLoadedRef = useRef( false );

	useEffect( () => {
		if ( ! showPlaceholder ) {
			setShowPlaceholder( true );
		}
	}, [ src ] );

	const onComputeImgType = useCallback( () => {
		const imgNode = imgRef.current;
		if ( ! imgNode ) {
			return;
		}
		const width = parseInt( imgObjectRef.current?.naturalWidth || 0 );
		const height = parseInt( imgObjectRef.current?.naturalHeight || 0 );
		const outerNode = imgNode.parentNode;
		let isLandscape = false;
		if ( width !== 0 && height !== 0 ) {
			const imageAspectRatio = ( height + 10 ) / width;

			const outerNodeHeight = parseInt( outerNode.clientHeight );
			const outerNodeWidth = parseInt( outerNode.clientWidth );
			const outerNodeAspectRatio = outerNodeHeight / outerNodeWidth;
			// eslint-disable-next-line no-unused-vars -- kept for the disabled data-type attribute below
			isLandscape = outerNodeAspectRatio > imageAspectRatio;
		}

		//outerNode.setAttribute( 'data-type', isLandscape ? 'landscape' : 'portrait' );
	}, [ imgRef, imgObjectRef ] );

	const onImgLoadLogic = useCallback( () => {
		imgHasLoadedRef.current = true;
		const imgNode = imgRef.current;
		if ( ! imgNode ) {
			return;
		}
		//urlsLoaded[src] = src;
		imgNode.src = src;

		imgNode.setAttribute( 'data-is-loaded', '' );
		setShowPlaceholder( false );
		if ( imgLoadedCallbackCalledRef.current ) {
			onLoad();
		}

		if ( addImageType ) {
			onComputeImgType();
		}
	}, [ src, setShowPlaceholder, addImageType, onComputeImgType ] );

	const imgIsCached = useMemo( () => {
		if ( src.startsWith( 'data:image/' ) ) {
			return true;
		}

		imgHasLoadedRef.current = false;
		timeoutHasRanRef.current = false;
		const img = new window.Image();
		imgObjectRef.current = img;
		//sometimes the image loads after 10-20ms. The experience is very bad. So if the image is not loaded instantly
		//we set a minimul time before the image should be shown. This way you will see the loader for a few hundred ms
		//then the image. This way the experience is much better than seeing a gray background for 10ms, this way it looks
		//weird
		clearTimeout( timeoutHasRanRef.current );
		counterTimeoutRef.current = setTimeout( () => {
			timeoutHasRanRef.current = true;
			if ( imgHasLoadedRef.current ) {
				return;
			}

			//check again if the image has loaded in case it loaded in a few miliseconds
			if ( img.complete ) {
				onImgLoadLogic();
			}
		}, 350 );

		img.onload = () => {
			if ( ! timeoutHasRanRef.current ) {
				return;
			}
			onImgLoadLogic();
		};

		img.src = src;
		return img.complete;
	}, [ src ] );

	useEffect( () => {
		return () => {
			clearTimeout( timeoutHasRanRef.current );
		};
	}, [] );

	const onImageLoadedCallback = () => {
		if ( ! showPlaceholder ) {
			imgLoadedCallbackCalledRef.current = true;
			onLoad();
		}
	};
	useLayoutEffect( () => {
		if ( imgObjectRef.current?.complete ) {
			onComputeImgType();
		}
	}, [] );

	return (
		<div
			className={ classnames( 'kubio-predefined-layouts__img__outer', {
				'kubio-predefined-layouts__img__outer--with-placeholder':
					! imgIsCached && showPlaceholder,
			} ) }
			{ ...props }
		>
			<img
				className={ classnames( 'kubio-predefined-layouts__img', {
					'kubio-predefined-layouts__img--with-animation':
						! imgIsCached,
				} ) }
				ref={ imgRef }
				src={ src }
				alt=""
				onLoad={ onImageLoadedCallback }
			/>
			{ ! imgIsCached && showPlaceholder && <ImgPlaceholder /> }
		</div>
	);
};
export { ImgWithLoading };
