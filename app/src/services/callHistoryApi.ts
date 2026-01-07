import type { CallHistoryEntry } from '../hooks/useLocalStorage';

const API_BASE_URL = import.meta.env.VITE_CALL_HISTORY_API_URL || '/v1-voice-chat-call-history';

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

/**
 * Sends call history data to the API for storage in DynamoDB
 */
export async function saveCallHistoryToAPI(callHistory: CallHistoryEntry): Promise<ApiResponse> {
    try {
        console.log('Sending call history to API:', callHistory);

        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(callHistory),
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status} ${response.statusText}`);
        }

        const responseData = await response.json();
        console.log('Call history API response:', responseData);

        return {
            success: true,
            data: responseData,
            message: 'Call history saved successfully'
        };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error('Error saving call history to API:', errorMessage);

        return {
            success: false,
            error: errorMessage,
            message: 'Failed to save call history'
        };
    }
}

/**
 * Retrieves a specific call history by callId from the API
 */
export async function getCallHistoryByIdFromAPI(callId: string): Promise<ApiResponse<CallHistoryEntry>> {
    try {
        console.log('Fetching call history from API for callId:', callId);

        const response = await fetch(`${API_BASE_URL}?callId=${encodeURIComponent(callId)}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status} ${response.statusText}`);
        }

        const responseData = await response.json();
        console.log('Call history fetch response:', responseData);

        return {
            success: true,
            data: responseData.callHistory,
            message: 'Call history retrieved successfully'
        };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error('Error fetching call history from API:', errorMessage);

        return {
            success: false,
            error: errorMessage,
            message: 'Failed to retrieve call history'
        };
    }
}

/**
 * Retrieves call history for a specific user from the API
 * Note: This would require a different Lambda endpoint or GSI implementation
 */
export async function getCallHistoryFromAPI(userId: string): Promise<ApiResponse<CallHistoryEntry[]>> {
    try {
        console.log('Fetching call history from API for user:', userId);

        const response = await fetch(`${API_BASE_URL}?userId=${encodeURIComponent(userId)}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status} ${response.statusText}`);
        }

        const responseData = await response.json();
        console.log('Call history fetch response:', responseData);

        return {
            success: true,
            data: responseData.callHistory || [],
            message: 'Call history retrieved successfully'
        };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error('Error fetching call history from API:', errorMessage);

        return {
            success: false,
            error: errorMessage,
            message: 'Failed to retrieve call history'
        };
    }
}