import { useMemo, useEffect } from 'react';
import type { FestivalId } from '../../../data/heroes';
import { useMotion } from '../Motion';
import type { HeroModelProps } from '../types';
import { festivalRig } from './Pose';

type Props = HeroModelProps & { heroId: FestivalId; preview?: boolean; scrub?: number };
export function FestivalModel(props: Props) {
  const { heroId, preview, star, live } = props;
  const rig = useMemo(() => festivalRig(heroId, preview, star, live), [heroId, preview, star, live]);
  useEffect(() => () => rig.dispose(), [rig]);
  useMotion(props, rig.pose);
  return <primitive object={rig.root} />;
}
