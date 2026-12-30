import { Button, Dialog, DialogActions, DialogTitle } from "@mui/material";

export default function ExitDialog({ open, cancel, confirm }) {
  return (
    // onClose: الضغط برا النافذة بيلغي
    <Dialog open={open} onClose={cancel}>
      <DialogTitle sx={{ textAlign: "center" }}>
        هل تريد حقاً مغادرة التطبيق؟
      </DialogTitle>

      <DialogActions sx={{ justifyContent: "center", paddingBottom: 2, gap: 2 }}>
        <Button variant="contained" onClick={cancel}>
          البقاء
        </Button>
        <Button variant="outlined" color="error" onClick={confirm}>
          مغادرة
        </Button>
      </DialogActions>
    </Dialog>
  );
}