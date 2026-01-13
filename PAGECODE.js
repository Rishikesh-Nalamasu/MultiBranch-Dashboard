import { fetch } from 'wix-fetch';
import wixStorage from 'wix-storage';
import wixLocation from 'wix-location';
import { getDataverseData, getDataverseDataUsingFetchXML } from 'backend/apibackend.jsw';
import { postData as postDataverseData } from 'backend/apibackend.jsw';
import { putData } from 'backend/apibackend.jsw';
import { deleteData as deleteDataverseData } from 'backend/apibackend.jsw';

$w.onReady(function () {
    const teacherData = wixStorage.session.getItem("teacherData");
    if (!teacherData) {
        wixLocation.to("/teachers-login");
        return;
    }

    const teacherObj = JSON.parse(teacherData);
    
    // Initial message with all required data
    const initMessage = {
        teacherData: teacherObj,
    };

    // Send initial data to the HTML component
    $w("#html1").postMessage(initMessage);

    // Handle messages from the HTML component
    $w("#html1").onMessage(async (event) => {
        if (event.data.type === 'NAVIGATE') {
            wixLocation.to(event.data.path);
        } 
        else if (event.data.type === 'HomeClicked') {
            // Handle home button click
            if (teacherObj.yesKeys.includes('admininterface')) {
                wixLocation.to("/copy-of-teacher-admin-center-alpha");
            } else {
                wixLocation.to("/copy-of-teachers-admin-center");
            }
        }
        else if (['GET', 'POST', 'PATCH', 'DELETE', 'GETFETCHXML'].includes(event.data.type)) {
            try {
                let result;
                
                // Call the appropriate backend function based on request type
                switch (event.data.type) {
                    case 'GET':
                        result = await getDataverseData(event.data.parameters);
                        break;
                    case 'GETFETCHXML':
                        result = await getDataverseDataUsingFetchXML(event.data.parameters, event.data.data);
                        break;
                    case 'POST':
                        result = await postDataverseData(event.data.parameters, event.data.data);
                        break;
                    case 'PATCH':
                        result = await putData(event.data.parameters, event.data.data);
                        break;
                    case 'DELETE':
                        result = await deleteDataverseData(event.data.parameters);
                        break;
                }
                
                if (result.success === true) {
                    $w("#html1").postMessage({
                        type: 'RESPONSE',
                        requestId: event.data.requestId,
                        data: result.data
                    });
                } else {
                    $w("#html1").postMessage({
                        type: 'RESPONSE',
                        requestId: event.data.requestId,
                        error: result.error
                    });
                }
                
            } catch (error) {
                $w("#html1").postMessage({
                    type: 'RESPONSE',
                    requestId: event.data.requestId,
                    error: error.message || `Failed to ${event.data.type} data`
                });
            }
        }
    });
});