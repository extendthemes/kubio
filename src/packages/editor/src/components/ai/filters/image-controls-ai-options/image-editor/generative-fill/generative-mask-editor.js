import { ReactSketchCanvas } from 'react-sketch-canvas';
import { useImageEditorContext } from '../context';
import { getImageSize } from '../../image-utils';
import { MaskEditorToolbar } from './mask-editor-toolbar';
import { useGenerativeImageContext } from './generative-image-context';
import { useEffect, useRef, useState } from '@wordpress/element';
import { buildCursorSVG } from './svg-cursor';

const GenerativeMaskEditor = () => {
	const { currentSelectedImage } = useImageEditorContext();

	const { setImageSize, imageSize, strokeSize, canvasRef, onStrokeAction } =
		useGenerativeImageContext();

	const [ cursorStyle, setCursorStyle ] = useState(
		buildCursorSVG( { radius: strokeSize } )
	);

	const [ canvasSize, setCanvasSize ] = useState( [
		imageSize[ 0 ],
		Math.min( 512, imageSize[ 1 ] ),
	] );

	useEffect( () => {
		( async () => {
			if ( currentSelectedImage ) {
				const img = await getImageSize( currentSelectedImage.filename );
				setImageSize( [ img.naturalWidth, img.naturalHeight ] );
			}
		} )();
	}, [ currentSelectedImage.filename ] );

	useEffect( () => {
		const _height = Math.min( 550, imageSize[ 1 ] );
		const _width = Math.round(
			imageSize[ 0 ] * ( _height / imageSize[ 1 ] )
		);

		setCanvasSize( [ _width, _height ] );
	}, [ imageSize ] );

	useEffect( () => {
		setCursorStyle( buildCursorSVG( { radius: strokeSize } ) );
	}, [ strokeSize ] );

	const containerRef = useRef();
	useEffect( () => {
		if ( ! containerRef.current ) {
			return;
		}
		const mutationObserver = new window.MutationObserver( function () {
			const canvasWithMask = containerRef.current.querySelector(
				'#react-sketch-canvas__stroke-group-0'
			);
			canvasWithMask?.removeAttribute( 'mask' );
		} );
		mutationObserver.observe( containerRef.current, {
			childList: true,
			subtree: true,
		} );
		return () => {
			mutationObserver.disconnect();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ containerRef.current ] );

	return (
		<div className="kubio-ai-image-generative-editor" ref={ containerRef }>
			{ imageSize[ 0 ] > 0 && canvasSize[ 0 ] > 0 && (
				<>
					<ReactSketchCanvas
						ref={ canvasRef }
						width={ canvasSize[ 0 ] }
						height={ canvasSize[ 1 ] }
						strokeWidth={ strokeSize }
						className="kubio-ai-generative-editor"
						strokeColor="black"
						backgroundImage={ currentSelectedImage.filename }
						canvasColor={ 'white' }
						exportWithBackgroundImage={ false }
						style={ cursorStyle }
						onStroke={ onStrokeAction }
					/>

					<MaskEditorToolbar />
				</>
			) }
		</div>
	);
};

export { GenerativeMaskEditor };
