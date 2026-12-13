import { useState } from 'react';
import './ErrorTest.css';

export function ErrorTest() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered by the Error Boundary button.');
  }

  return (
    <button className="error-test__button" type="button" onClick={() => setShouldThrow(true)}>
      Test Error Boundary
    </button>
  );
}
