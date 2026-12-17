/** La carte de « Espace jeux » : crème, un trait d'encre, sans ombre — celle du port. */
export default function Panel({ as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`mg-card p-4 ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
