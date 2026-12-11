const getIsRequiredForCompatibility = () => {
	return ! ( window?.kubioUtilsData?.featuresVersion > 1 );
};

export { getIsRequiredForCompatibility };
