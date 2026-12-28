# مهام الفريق

صفحة واحدة لتحديث قائمة المهام اليومية: الصق الرسالة من واتساب، عدّلها، وأرسلها للفريق.

https://newsaleh.github.io/ToDoMessage/

- `message.js`: قراءة رسالة واتساب وكتابتها، بدون أي اعتماد على الصفحة.
- `app.js` و`styles.css` و`index.html`: الواجهة.
- `sw.js`: العمل بدون إنترنت. أي ملف جديد تحتاجه الصفحة يُضاف إلى `FILES`.
- لا توجد خطوة بناء. النشر عبر GitHub Pages من فرع `main`.
- كل البيانات محفوظة على جهاز المستخدم فقط (`localStorage`).

الاختبارات: `node --test tests/*.test.js`

الخط: Readex Pro، برخصة OFL (`fonts/OFL.txt`).
