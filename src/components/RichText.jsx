// Mengubah **tebal** dan *miring* menjadi elemen. Teks lain ditampilkan apa adanya.
const TOKEN = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;

export default function RichText({ text, as: Tag = 'span' }) {
  const parts = String(text).split(TOKEN).filter(Boolean);
  return (
    <Tag>
      {parts.map((part, i) => {
        if (part.startsWith('***')) return <strong key={i}><em>{part.slice(3, -3)}</em></strong>;
        if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
        return part;
      })}
    </Tag>
  );
}
