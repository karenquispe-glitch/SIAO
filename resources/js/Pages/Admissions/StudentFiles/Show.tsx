import React from 'react';
import { StudentFileShow } from '../../../../../src/components/students/StudentFileShow';

export default function ShowFile({ user, selectedStudentId, selectedEnrollmentId, onSelectStudent, onBackToList }: any) {
  return (
    <StudentFileShow
      user={user}
      selectedStudentId={selectedStudentId}
      selectedEnrollmentId={selectedEnrollmentId}
      onSelectStudent={onSelectStudent}
      onBackToList={onBackToList}
    />
  );
}
