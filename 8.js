
const ROLL_NUMBER_QUESTION = 'Roll number';
const PHOTO_QUESTION = 'Upload your picture';

function onFormSubmit(e) {
	const response = e.response;
	const answers = {};

	response.getItemResponses().forEach((itemResponse) => {
		answers[itemResponse.getItem().getTitle()] = itemResponse.getResponse();
	});

	const rollNumber = String(answers[ROLL_NUMBER_QUESTION] || '').trim();
	const uploadedIds = answers[PHOTO_QUESTION];
	const fileIds = Array.isArray(uploadedIds)
		? uploadedIds
		: uploadedIds ? [uploadedIds] : [];

	let valid = Boolean(rollNumber) && fileIds.length === 1;
	const files = [];

	if (valid) {
		try {
			const file = DriveApp.getFileById(fileIds[0]);
			const name = file.getName();
			const dot = name.lastIndexOf('.');
			const baseName = dot > 0 ? name.substring(0, dot) : name;
			const mimeType = file.getMimeType();
			valid = baseName === rollNumber && mimeType.startsWith('image/');
			files.push(file);
		} catch (error) {
			valid = false;
		}
	}

	if (!valid) {
		files.forEach((file) => file.setTrashed(true));
		e.source.deleteResponse(response.getId());
	}
}
