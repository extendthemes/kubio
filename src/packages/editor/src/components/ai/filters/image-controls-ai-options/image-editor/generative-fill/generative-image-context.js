import {
	createContext,
	useContext,
	useRef,
	useState,
	useReducer,
} from '@wordpress/element';
import { useImageEditorContext } from '../context';

const GenerativeImageContext = createContext( {} );

const useGenerativeImageContext = () => useContext( GenerativeImageContext );
const defaultPaintQueue = {
	canRedo: false,
	canUndo: false,
	cursor: 0,
	queue: [],
	images: [],
};

const IMAGE_ACTIONS = {
	REDO: 'redo',
	UNDO: 'undo',
	INSERT: 'insert',
};
const imageActionsReducer = ( state, action ) => {
	let newPosition = 0;
	const MIN_POSITION = 0;
	const MAX_POSITION = state.images.length - 1;

	const calculateActions = ( position, newMax = false ) => {
		return {
			canUndo: position > 0,
			canRedo: newMax === false ? position < MAX_POSITION : false,
		};
	};

	switch ( action.type ) {
		case IMAGE_ACTIONS.UNDO:
			newPosition = state.cursor > MIN_POSITION ? state.cursor - 1 : 0;

			action.setCurrentSelectedImage( state.images[ newPosition ] );
			return {
				...state,
				...calculateActions( newPosition ),
				cursor: newPosition,
			};

		case IMAGE_ACTIONS.REDO:
			newPosition =
				state.cursor < MAX_POSITION ? state.cursor + 1 : MAX_POSITION;

			action.setCurrentSelectedImage( state.images[ newPosition ] );
			return {
				...state,
				...calculateActions( newPosition ),
				cursor: newPosition,
			};

		case IMAGE_ACTIONS.INSERT:
			const prevImages = state.images;

			const newImages =
				prevImages.length > 1 && state.cursor > 0
					? prevImages.slice( 0, state.cursor )
					: prevImages;
			newImages.push( action.image );
			newPosition = newImages.length - 1;
			action.setCurrentSelectedImage( action.image );

			return {
				...state,
				images: newImages,
				...calculateActions( newPosition, newImages.length ),
				cursor: newPosition,
			};
	}

	return state;
};

const useGenerativeImageContextData = () => {
	const { setCurrentSelectedImage } = useImageEditorContext();

	const defaultPaintActions = {
		undo: false,
		redo: false,
		isDirty: false,
		images: [],
	};
	const canvasRef = useRef( false );
	const [ strokeSize, setStrokeSize ] = useState( 30 );
	const [ imageSize, setImageSize ] = useState( [ 0, 0 ] );
	const [ newImageGenerated, setNewImageGenerated ] = useState( false );

	/* undo/redo actions */
	const [ paintQueue, setPaintQueue ] = useState( defaultPaintQueue );
	const [ isPainting, setIsPainting ] = useState( false );
	const [ paintActions, setPaintActions ] = useState( defaultPaintActions );

	const [ imageActions, imageActionsDispatch ] = useReducer(
		imageActionsReducer,
		defaultPaintQueue
	);

	const calculatePaintActions = () => {
		setPaintActions( {
			undo: paintQueue.cursor > -1,
			redo: paintQueue.cursor < paintQueue.queue.length - 1,
			isDirty: true,
		} );
	};

	const movePaintQueueCursor = ( inc ) => {
		const queue = paintQueue;
		queue.cursor = queue.cursor + inc;

		setPaintQueue( () => {
			return queue;
		} );
		calculatePaintActions();
	};

	const resetPaintQueue = () => {
		setPaintQueue( defaultPaintQueue );
		setPaintActions( defaultPaintActions );
	};

	const onStrokeAction = () => {
		// we ignore when the stroke starts
		if ( isPainting === false ) {
			setIsPainting( true );
			return;
		}
		const queue = paintQueue;
		let actions = queue.queue;

		queue.cursor = queue.cursor >= -1 ? queue.cursor + 1 : -1;
		if ( queue.cursor > -1 ) {
			actions = queue.queue.slice( 0, queue.cursor );
		}

		actions.push( 1 );
		queue.queue = actions;

		setPaintQueue( queue );
		calculatePaintActions();
		setIsPainting( false );
	};

	const resetCanvasAction = () => {
		resetPaintQueue();
		canvasRef.current.resetCanvas();
	};

	const clearCanvasAction = () => {
		movePaintQueueCursor( -1 );
		canvasRef.current.clearCanvas();
	};

	const redoAction = () => {
		movePaintQueueCursor( 1 );
		canvasRef.current.redo();
	};

	const undoAction = () => {
		movePaintQueueCursor( -1 );
		canvasRef.current.undo();
	};

	/* undo/redo actions */

	const undoImageAction = () => {
		imageActionsDispatch( {
			type: IMAGE_ACTIONS.UNDO,
			setCurrentSelectedImage,
		} );
	};

	const redoImageAction = () => {
		imageActionsDispatch( {
			type: IMAGE_ACTIONS.REDO,
			setCurrentSelectedImage,
		} );
	};

	const addGeneratedImageToQueue = ( image ) => {
		imageActionsDispatch( {
			type: IMAGE_ACTIONS.INSERT,
			setCurrentSelectedImage,
			image,
		} );
	};

	/* undo/redo generated images */

	const exportSketchImage = async () => {
		const data = await canvasRef.current.exportImage( 'png' );
		const canvas = document.createElement( 'canvas' );

		canvas.width = imageSize[ 0 ];
		canvas.height = imageSize[ 1 ];
		const ctx = canvas.getContext( '2d' );
		ctx.clearRect( 0, 0, canvas.width, canvas.height );

		// white background
		ctx.fillStyle = 'white';
		ctx.fillRect( 0, 0, canvas.width, canvas.height );

		// eslint-disable-next-line no-undef
		const image = new window.Image();
		image.src = data;

		await image.decode();
		ctx.drawImage( image, 0, 0, imageSize[ 0 ], imageSize[ 1 ] );

		return canvas.toDataURL();
	};

	return {
		canvasRef,
		resetCanvasAction,
		redoAction,
		undoAction,
		strokeSize,
		setStrokeSize,
		exportSketchImage,
		imageSize,
		setImageSize,
		onStrokeAction,
		paintActions,
		newImageGenerated,
		setNewImageGenerated,
		resetPaintQueue,
		clearCanvasAction,
		undoImageAction,
		redoImageAction,
		imageActions,
		addGeneratedImageToQueue,
		imageActionsDispatch,
		IMAGE_ACTIONS,
	};
};

export {
	GenerativeImageContext,
	useGenerativeImageContext,
	useGenerativeImageContextData,
};
