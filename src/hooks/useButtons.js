
import { useEffect, useState } from "react";
import { defaultButtons } from "../data/defaultButtons";

const STORAGE_KEY = "nexdeck-buttons";

export default function useButtons() {
    const [buttons, setButtons] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : defaultButtons;
        } catch {
            return defaultButtons;
        }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(buttons));
    }, [buttons]);

    function addButton(button) {
        setButtons((previous) => [
            ...previous,
            { ...button, id: crypto.randomUUID() },
        ]);
    }

    function updateButton(id, updatedButton) {
        setButtons((previous) =>
            previous.map((button) =>
                button.id === id ? { ...button, ...updatedButton } : button
            )
        );
    }

    function deleteButton(id) {
        setButtons((previous) =>
            previous.filter((button) => button.id !== id)
        );
    }

    function reorderButtons(newButtons) {
        setButtons(newButtons);
    }

    return {
        buttons,
        addButton,
        updateButton,
        deleteButton,
        reorderButtons,
    };
}
