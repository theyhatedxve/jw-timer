import { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useLocalProfile } from '../hooks/useLocalProfile';
import ProfileSetupPrompt from '../components/onboarding/ProfileSetupPrompt';
import { en } from '../../constants/strings/en';
import { homeEn } from '../../constants/strings/homeEn';

import { homeService } from '../../bootstrap/homeDependencies';
import HomeView from '../components/home/HomeView';
import { useHomeDashboard } from '../hooks/useHomeDashboard';
import {
  loadMeetingAssignmentsSnapshot,
  type MeetingAssignmentsSnapshot,
} from './MeetingAssignmentsViewScreen';

export default function HomeScreen() {
  const navigation = useNavigation();
  const model = useHomeDashboard(homeService);
  const { state } = useLocalProfile();
  const nextMeeting = model.state.status === 'ready' ? model.state.snapshot.next?.meeting.draft ?? null : null;
  const profileName = state.status === 'ready' && state.profile ? state.profile.name : homeEn.profile;
  const [meetingAssignments, setMeetingAssignments] = useState<MeetingAssignmentsSnapshot | null>(null);

  useFocusEffect(useCallback(() => {
    if (!nextMeeting) {
      setMeetingAssignments(null);
      return;
    }
    setMeetingAssignments(
      loadMeetingAssignmentsSnapshot(nextMeeting.meetingType, nextMeeting.meetingDate, profileName),
    );
  }, [nextMeeting?.meetingType, nextMeeting?.meetingDate, profileName]));

  if (state.status === 'ready' && !state.profile) {
    return <ProfileSetupPrompt title={en.sections.home.title} />;
  }

  return (
    <HomeView
      {...model}
      profile={state.status === 'ready' ? state.profile : null}
      meetingAssignments={meetingAssignments}
      openMeetingAssignments={(meetingType, meetingDate) =>
        navigation.navigate('MeetingAssignmentsView', { meetingType, meetingDate })
      }
      openProgram={meetingId =>
        navigation.navigate('Main', { screen: 'Meetings', params: { meetingId, requestId: String(Date.now()) } })
      }
      openMeetings={() =>
        navigation.navigate('Main', { screen: 'Meetings' })
      }
      openTimer={() =>
        navigation.navigate('Main', { screen: 'Timer' })
      }
      openProfile={() =>
        navigation.navigate('EditProfile')
      }
    />
  );
}
