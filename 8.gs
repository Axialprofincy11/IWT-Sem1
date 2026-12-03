const ROLL_NUMBER_QUESTION = 'Roll number';
const PHOTO_QUESTION = 'Upload your picture';
function onFormSubmit(e) {
  // Get the submitted response
  const response = e.response;

  // Store all answers using their question titles
  const answers = {};

  response.getItemResponses().forEach(function (itemResponse) {
    const title = itemResponse.getItem().getTitle();
    const answer = itemResponse.getResponse();

    answers[title] = answer;
  });

  // Get roll number
  const rollNumber = String(
    answers[ROLL_NUMBER_QUESTION] || ''
  ).trim();

  // Get uploaded file IDs
  const uploadedIds = answers[PHOTO_QUESTION];

  let fileIds = [];

  if (Array.isArray(uploadedIds)) {
    fileIds = uploadedIds;
  } else if (uploadedIds) {
    fileIds = [uploadedIds];
  }

  // Initially assume the response is valid
  let valid = true;

  // Keep track of files we successfully access
  const files = [];
  if (!rollNumber) {
    valid = false;
  }
  if (fileIds.length !== 1) {
    valid = false;
  }

  if (valid) {
    try {
      const file = DriveApp.getFileById(fileIds[0]);

      files.push(file);

      const fileName = file.getName();
      const mimeType = file.getMimeType();

      // Remove the extension from the filename
      const dotPosition = fileName.lastIndexOf('.');

      const baseName =
        dotPosition > 0
          ? fileName.substring(0, dotPosition)
          : fileName;

      // Filename must exactly match the roll number
      const correctName = baseName === rollNumber;

      // File must be an image
      const isImage = mimeType.startsWith('image/');

      if (!correctName || !isImage) {
        valid = false;
      }

    } catch (error) {
      // Could not access the uploaded file
      valid = false;
    }
  }
  if (!valid) {

    // Move uploaded files to Trash
    files.forEach(function (file) {
      try {
        file.setTrashed(true);
      } catch (error) {
        console.log(
          'Could not trash file: ' + error.message
        );
      }
    });

    // Delete the Google Forms response
    try {
      e.source.deleteResponse(response.getId());
    } catch (error) {
      console.log(
        'Could not delete response: ' + error.message
      );
    }
  }
}