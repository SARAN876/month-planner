
import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateSelectArg } from "@fullcalendar/core/index.js";

import {
  Box,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  Stack,
  Chip,
  AppBar,
  Toolbar,
} from "@mui/material";

type Category = "To Do" | "In Progress" | "Review" | "Completed";

interface Task {
  id: string;
  name: string;
  category: Category;
  start: string;
  end: string;
}

const CATEGORIES: Category[] = ["To Do", "In Progress", "Review", "Completed"];

const catColors: Record<Category, string> = {
  "To Do": "#616161",
  "In Progress": "#ff9800",
  Review: "#9c27b0",
  Completed: "#2e7d32",
};

export default function MonthPlannerFullScreen() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      name: "UI Design",
      category: "In Progress",
      start: "2025-08-18",
      end: "2025-08-21",
    },
    {
      id: "2",
      name: "API Integration",
      category: "To Do",
      start: "2025-08-04",
      end: "2025-08-09",
    },
  ]);

  const [selectedCats, setSelectedCats] = useState<Category[]>(CATEGORIES);
  const [search, setSearch] = useState("");

  const [adding, setAdding] = useState(false);
  const [newTask, setNewTask] = useState<{
    name: string;
    category: Category;
    start: string;
    end: string;
  }>({ name: "", category: "To Do", start: "", end: "" });

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setNewTask({
      name: "",
      category: "To Do",
      start: selectInfo.startStr,
      end: selectInfo.endStr,
    });
    setAdding(true);
  };

  const handleSaveTask = () => {
    if (!newTask.name.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: newTask.name.trim(),
        category: newTask.category,
        start: newTask.start,
        end: newTask.end,
      },
    ]);
    setAdding(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCats(CATEGORIES);
  };

  // Convert tasks → FullCalendar events
  const events = tasks
    .filter(
      (t) =>
        t.name.toLowerCase().includes(search.toLowerCase()) &&
        selectedCats.includes(t.category)
    )
    .map((t) => ({
      id: t.id,
      title: t.name,
      start: t.start,
      end: t.end,
      backgroundColor: catColors[t.category],
      borderColor: catColors[t.category],
    }));

  return (
    <Box sx={{ width: "100vw", height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Top Filters Toolbar */}
      <AppBar position="static" sx={{ bgcolor: "#263238" }}>
        <Toolbar sx={{ flexWrap: "wrap", gap: 2 }}>
          {/* Category Filter */}
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                label={c}
                sx={{
                  bgcolor: selectedCats.includes(c) ? catColors[c] : "grey.700",
                  color: "white",
                }}
                onClick={() =>
                  setSelectedCats((prev) =>
                    prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
                  )
                }
              />
            ))}
          </Stack>

          {/* Search */}
          <TextField
            size="small"
            variant="outlined"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ bgcolor: "white", borderRadius: 1, minWidth: 200 }}
          />

          {/* Reset */}
          <Button
            variant="contained"
            color="secondary"
            onClick={handleResetFilters}
          >
            Reset
          </Button>
        </Toolbar>
      </AppBar>

      {/* Calendar */}
      <Box sx={{ flexGrow: 1, minHeight: 0 }}>
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          selectable={true}
          select={handleDateSelect}
          events={events}
          eventDisplay="block"
          height="100%"
        />
      </Box>

      <Dialog open={adding} onClose={() => setAdding(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Task</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            label="Task Name"
            value={newTask.name}
            onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
          />
          <Select
            fullWidth
            value={newTask.category}
            onChange={(e) =>
              setNewTask({ ...newTask, category: e.target.value as Category })
            }
          >
            {CATEGORIES.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </Select>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAdding(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveTask}
            disabled={!newTask.name.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
