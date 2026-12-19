
import { useEffect, useState } from "react";
import { BookSearch, ChevronDown, ChevronUp } from "lucide-react";
import "./DictionaryWidget.css";

function DictionaryWidget({ word }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [showDefinition, setShowDefinition] = useState(false);

    useEffect(() => {
        if (!word) return;

        let cancelled = false;

        async function fetchDefinition() {
            setLoading(true);
            setError(false);
            setData(null);

            try {
                const response = await fetch(
                    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
                );

                if (!response.ok) {
                    throw new Error("Word not found");
                }

                const result = await response.json();

                if (!cancelled) {
                    setData(result[0]);
                }
            } catch {
                if (!cancelled) setError(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchDefinition();

        return () => {
            cancelled = true;
        };
    }, [word]);

    if (loading) {
        return <div className="dictionary-header">Looking up word...</div>;
    }

    if (error || !data) {
        return <div className="dictionary-header">No dictionary entry found.</div>;
    }

    return (
        <div className="dictionary-widget">
            <div className="dictionary-header">
                <h2><BookSearch className="dictionary-header-icon"/> DEFINITIONS:</h2>
                <button className={`dictionary-toggle ${showDefinition ? "open" : ""}`} onClick={() => setShowDefinition(!showDefinition)}>
                    <ChevronDown className="dictionary-toggle-icon"/>
                </button>
            </div>
            <div className={`dictionary-meanings ${showDefinition ? "expanded" : ""}`}>
                <div className="dictionary-meaning">
                    {data.meanings.map((meaning, index) => (
                        <section className="dictionary-meaning" key={index}>
                            <h3>{meaning.partOfSpeech}</h3>

                            {meaning.definitions.slice(0,4).map((definition, i) => (
                                <div className="dictionary-definition" key={i}>
                                    <p>
                                        <span className="definition-number">
                                            {i + 1}.
                                        </span>
                                        {definition.definition}
                                    </p>

                                    {definition.example && (
                                        <p className="dictionary-example">
                                            "{definition.example}"
                                        </p>
                                    )}
                                </div>
                            ))}
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default DictionaryWidget;
