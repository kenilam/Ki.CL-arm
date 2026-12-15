import React from 'react';

// Context
import { useEngineContext } from 'arm/trial/home/workspace/stage/scene/engine/context';

// Partials
import { Case } from './case';

const Cases: React.FunctionComponent = () => {
  const { boxes } = useEngineContext();

  return (
    <>
      {boxes.map((box) => {
        return <Case id={box.id} key={box.id} />;
      })}
    </>
  );
};

export { Cases };
