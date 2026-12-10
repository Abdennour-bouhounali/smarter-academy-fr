/** La carte de « Espace jeux » : blanche, bordure bleue épaisse, ombre plate — celle de l'accueil. */
export default function Panel({ as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`mg-card p-3.5 ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
