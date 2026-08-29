import React from 'react';
import { StudentsIndex } from '../../../../../src/components/students/StudentsIndex';

export default function Index({ user, onSelectStudent }: any) {
  return <StudentsIndex user={user} onSelectStudent={onSelectStudent} />;
}
