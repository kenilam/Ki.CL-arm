import React from 'react';

import classNames from 'classnames';

import { CLASS_NAME } from 'arm/constants';

import { useGraphContext } from 'arm/client/home/panel/stats/graph/context';

import './styles.scss';

// A measure over time, newest at the end: a line over a wash of its colour, cut where there's no value, over a dashed reference with its name and number (D186).
const Graph: React.FunctionComponent = () => {
  const { at, drawn, kind, label, length, reference } = useGraphContext();

  return (
    <svg
      aria-label={label}
      className={classNames(
        `${CLASS_NAME}__graph`,
        `${CLASS_NAME}__graph--${kind}`
      )}
      role='img'
    >
      <line
        className={`${CLASS_NAME}__graph__grid`}
        x1='0'
        x2='100%'
        y1='100%'
        y2='100%'
      />
      <line
        className={`${CLASS_NAME}__graph__reference`}
        x1='0'
        x2='100%'
        y1={`${at}%`}
        y2={`${at}%`}
      />
      <svg
        height='100%'
        preserveAspectRatio='none'
        viewBox={`0 0 ${Math.max(1, length - 1)} 100`}
        width='100%'
      >
        <path className={`${CLASS_NAME}__graph__area`} d={drawn.area} />
        <path
          className={`${CLASS_NAME}__graph__line`}
          d={drawn.line}
          vectorEffect='non-scaling-stroke'
        />
      </svg>
      <text
        className={`${CLASS_NAME}__graph__label`}
        dominantBaseline={at < 25 ? 'hanging' : 'auto'}
        textAnchor='end'
        x='100%'
        y={`${at}%`}
      >
        {reference.label}
      </text>
    </svg>
  );
};

export { Graph };
