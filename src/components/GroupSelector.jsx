import { useLanguage } from "../context/LanguageContext";

export default function GroupSelector({ onSelect }) {
    const { t } = useLanguage();
    return (
        <div className="flex gap-4">
        <button
        onClick={() => onSelect("solo")}
        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
        {t('groupSelector.solo')}
        </button>
        <button
        onClick={() => onSelect("grupo")}
        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
        >
        {t('groupSelector.group')}
        </button>
        </div>
    );
}
