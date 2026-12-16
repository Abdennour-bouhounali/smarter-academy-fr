import { useContext, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';

/** Enregistrer une offre : le bouton occupé, le refus du serveur en toutes lettres, « enregistré » jusqu'à la prochaine frappe. */
export function useOfferForm(onSaved) {
  const { token } = useContext(AuthContext);
  const [state, setState] = useState(null);
  const save = async (send) => {
    setState({ busy: true });
    try {
      onSaved(await send(token));
      setState({ saved: true });
    } catch (caught) {
      setState({ error: caught.message });
    }
  };
  return { state, save, refuse: (error) => setState({ error }), touched: () => setState(null) };
}
