import { useCallback, useState } from 'react';
import { scopedStorage } from '../../utils/storage';
import { HATS } from './portZero';

const KEY = 'sa_zero_hat';
const read = () => {
  const hat = scopedStorage.getItem(KEY);
  return HATS[hat] ? hat : 'none';
};

/** The hat Zéro wears in the port: the student's own choice on « Moi », kept on his device, worn on every screen. */
export function useHat() {
  const [hat, setHat] = useState(read);
  const wear = useCallback((id) => {
    if (!HATS[id]) return;
    scopedStorage.setItem(KEY, id);
    setHat(id);
  }, []);
  return [hat, wear];
}
