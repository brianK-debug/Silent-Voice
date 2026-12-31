import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Main: undefined;
  Tutorial: { id: string; title: string };
  GestureDetail: { id: string; title: string };
};

export type TabParamList = {
  Home: undefined;
  Recognition: undefined;
  Tutorials: undefined;
  Settings: undefined;
};

export type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Main'
>;

export type TutorialScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Tutorial'
>;

export type GestureDetailScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'GestureDetail'
>; 