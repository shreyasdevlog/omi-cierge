import os.path
import datetime
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

# If modifying these scopes, delete the file token.json.
SCOPES = ['https://www.googleapis.com/auth/calendar.events']

def get_calendar_service():
    """
    Authenticates and returns the Google Calendar service.
    """
    creds = None
    # The file token.json stores the user's access and refresh tokens, and is
    # created automatically when the authorization flow completes for the first
    # time.
    
    # We look for token.json and credentials.json in the project root
    # Project root is two levels up from this file (backend/utils/calendar.py)
    root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    token_path = os.path.join(root_dir, 'token.json')
    creds_path = os.path.join(root_dir, 'credentials.json')

    if os.path.exists(token_path):
        creds = Credentials.from_authorized_user_file(token_path, SCOPES)
    
    # If there are no (valid) credentials available, let the user log in.
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.exists(creds_path):
                raise FileNotFoundError(f"credentials.json not found at {creds_path}. Please place it in the project root.")
            
            flow = InstalledAppFlow.from_client_secrets_file(creds_path, SCOPES)
            creds = flow.run_local_server(port=0)
        
        # Save the credentials for the next run
        with open(token_path, 'w') as token:
            token.write(creds.to_json())

    return build('calendar', 'v3', credentials=creds)

def execute_calendar_sync(follow_up_intent: dict):
    """
    Creates real events in the user's Primary Google Calendar based on follow-up intent.
    """
    try:
        service = get_calendar_service()
        
        dates = follow_up_intent.get('dates', [])
        titles = follow_up_intent.get('titles', [])
        
        for date_str, title in zip(dates, titles):
            # Gemini might return '2026-02-17' or 'next Tuesday' (though we asked for dates)
            # We'll try to parse it. If it's just '2026-02-17', we add a default time.
            
            start_time_str = date_str
            # If no time is specified, assume 10:00 AM
            if len(date_str) == 10:
                start_time_str = f"{date_str}T10:00:00"
            
            # Parse start time
            try:
                start_dt = datetime.datetime.fromisoformat(start_time_str)
            except ValueError:
                print(f"Skipping event '{title}' due to unparseable date: {date_str}")
                continue
                
            # Default duration: 30 minutes
            end_dt = start_dt + datetime.timedelta(minutes=30)
            
            event = {
                'summary': title,
                'description': 'Scheduled by Cierge AI Butler',
                'start': {
                    'dateTime': start_dt.isoformat(),
                    'timeZone': 'Asia/Kolkata',
                },
                'end': {
                    'dateTime': end_dt.isoformat(),
                    'timeZone': 'Asia/Kolkata',
                },
            }

            event = service.events().insert(calendarId='primary', body=event).execute()
            print(f"\n[CALENDAR SYNC] Event created: {event.get('htmlLink')}")
            
    except Exception as e:
        print(f"Error syncing with Google Calendar: {e}")
        # We don't want to crash the whole webhook if calendar sync fails
