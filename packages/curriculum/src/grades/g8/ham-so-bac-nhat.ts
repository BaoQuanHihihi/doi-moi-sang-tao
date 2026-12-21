import type { TopicDef } from '../../types'

const r = String.raw

export const hamSoBacNhat: TopicDef = {
  slug: 'ham-so-bac-nhat',
  title: 'Hàm số và đồ thị, hàm số bậc nhất',
  skills: [
    {
      slug: 'toa-do-diem',
      title: 'Xác định tọa độ của một điểm trên mặt phẳng tọa độ',
      description: r`Đọc và biểu diễn điểm $M(x_0; y_0)$ trên mặt phẳng tọa độ: hoành độ trên trục ngang, tung độ trên trục đứng; nhận biết điểm nằm trên các trục.`,
      examplePattern: r`Biểu diễn các điểm $A(2; -3)$ và $B(-1; 0)$ trên mặt phẳng tọa độ. Điểm $B$ nằm trên trục nào?`,
      errors: [
        {
          slug: 'dao-hoanh-tung',
          label: 'Đảo hoành độ với tung độ',
          wrongExample: r`Biểu diễn $A(2; -3)$ bằng cách đi sang trái $3$ đơn vị rồi lên $2$ đơn vị`,
          tip: r`Hoành độ viết trước, ứng với trục ngang: sang phải $2$, rồi xuống $3$ theo trục đứng.`,
        },
        {
          slug: 'nham-truc',
          label: 'Nhầm điểm có tung độ bằng 0 nằm trên trục tung',
          wrongExample: r`$B(-1; 0)$ nằm trên trục tung`,
          tip: r`Tung độ bằng $0$ nghĩa là điểm không lên, không xuống: $B$ nằm trên trục hoành.`,
        },
      ],
    },
    {
      slug: 'gia-tri-ham-so',
      title: 'Tính giá trị của hàm số tại một giá trị của biến',
      description: r`Với hàm số $y = f(x)$ cho bằng công thức hoặc bảng, tính $f(a)$ bằng cách thay $x = a$.`,
      examplePattern: r`Cho hàm số $y = f(x) = 2x^2 - 1$. Tính $f(-2)$ và $f(0)$.`,
      errors: [
        {
          slug: 'binh-phuong-so-am',
          label: 'Thay số âm không có ngoặc nên sai dấu',
          wrongExample: r`$f(-2) = 2 \cdot -2^2 - 1 = -9$`,
          tip: r`$f(-2) = 2 \cdot (-2)^2 - 1 = 2 \cdot 4 - 1 = 7$.`,
        },
        {
          slug: 'hieu-f-la-thua-so',
          label: 'Hiểu f(a) là f nhân với a',
          wrongExample: r`$f(-2) = f \cdot (-2)$`,
          tip: r`$f(-2)$ là giá trị của hàm số khi $x = -2$: thay $x$ bằng $-2$ vào công thức.`,
        },
      ],
    },
    {
      slug: 'nhan-biet-ham-bac-nhat',
      title: 'Nhận biết hàm số bậc nhất và các hệ số a, b',
      description: r`Nhận biết hàm số dạng $y = ax + b$ với $a \neq 0$; chỉ ra hệ số $a$ (hệ số của $x$) và $b$.`,
      examplePattern: r`Trong các hàm số $y = 3 - 2x$, $y = \frac{2}{x} + 1$, $y = 0x + 4$, $y = x^2$, hàm số nào là hàm số bậc nhất? Chỉ ra $a$, $b$.`,
      errors: [
        {
          slug: 'nham-a-b',
          label: 'Lấy số đứng đầu làm hệ số a',
          wrongExample: r`$y = 3 - 2x$ có $a = 3$, $b = -2$`,
          tip: r`$a$ là hệ số của $x$: viết lại $y = -2x + 3$, nên $a = -2$, $b = 3$.`,
        },
        {
          slug: 'bien-o-mau',
          label: 'Coi hàm số có biến ở mẫu là hàm số bậc nhất',
          wrongExample: r`$y = \frac{2}{x} + 1$ là hàm số bậc nhất với $a = 2$`,
          tip: r`$x$ nằm ở mẫu nên không có dạng $ax + b$; đây không phải hàm số bậc nhất.`,
        },
      ],
    },
    {
      slug: 'diem-thuoc-do-thi',
      title: 'Kiểm tra điểm thuộc đồ thị và tìm tham số',
      description: r`Điểm $M(x_0; y_0)$ thuộc đồ thị $y = f(x)$ khi $y_0 = f(x_0)$; dùng điều kiện này để tìm tham số.`,
      examplePattern: r`Điểm $M(1; 2)$ có thuộc đồ thị hàm số $y = 3x - 1$ không? Tìm $m$ để đồ thị hàm số $y = mx + 3$ đi qua $N(2; -1)$.`,
      errors: [
        {
          slug: 'thay-nguoc-toa-do',
          label: 'Thay hoành độ vào y và tung độ vào x',
          wrongExample: r`Với $M(1; 2)$: thay $x = 2$, $y = 1$ vào $y = 3x - 1$`,
          tip: r`$M(1; 2)$ có $x = 1$, $y = 2$: $3 \cdot 1 - 1 = 2$ đúng nên $M$ thuộc đồ thị.`,
        },
        {
          slug: 'giai-sai-dau',
          label: 'Sai dấu khi giải tìm tham số',
          wrongExample: r`$-1 = 2m + 3 \Rightarrow m = 2$`,
          tip: r`$2m = -1 - 3 = -4$ nên $m = -2$; thay lại để kiểm tra.`,
        },
      ],
    },
    {
      slug: 've-do-thi',
      title: 'Vẽ đồ thị hàm số bậc nhất',
      description: r`Xác định hai điểm của đồ thị, thường là giao điểm với trục tung $(0; b)$ và trục hoành $\left(-\frac{b}{a}; 0\right)$, rồi vẽ đường thẳng qua hai điểm đó.`,
      examplePattern: r`Vẽ đồ thị hàm số $y = 2x - 4$.`,
      errors: [
        {
          slug: 'giao-truc-hoanh-sai',
          label: 'Tìm sai giao điểm với trục hoành',
          wrongExample: r`Cho $y = 0$: $x = -2$, đồ thị cắt trục hoành tại $(-2; 0)$`,
          tip: r`Giải $2x - 4 = 0$ được $x = 2$: giao điểm là $(2; 0)$; thử lại $2 \cdot 2 - 4 = 0$.`,
        },
        {
          slug: 'dao-toa-do-giao-diem',
          label: 'Viết ngược tọa độ giao điểm với trục tung',
          wrongExample: r`Đồ thị cắt trục tung tại $(-4; 0)$`,
          tip: r`Trên trục tung $x = 0$, nên giao điểm là $(0; -4)$.`,
        },
      ],
    },
    {
      slug: 'he-so-goc',
      title: 'Dùng hệ số góc để xét hai đường thẳng song song, cắt nhau',
      description: r`Với $y = ax + b$ và $y = a'x + b'$: song song khi $a = a'$, $b \neq b'$; trùng nhau khi $a = a'$, $b = b'$; cắt nhau khi $a \neq a'$.`,
      examplePattern: r`Cho hai đường thẳng $y = 2x + 1$ và $y = (m - 1)x - 3$. Tìm $m$ để hai đường thẳng song song.`,
      errors: [
        {
          slug: 'quen-dieu-kien-b',
          label: 'Quên điều kiện b khác b′ khi xét song song',
          wrongExample: r`$y = 2x + 1$ và $y = 2x + 1$ song song vì cùng hệ số góc $2$`,
          tip: r`Cùng $a$ và cùng $b$ thì hai đường thẳng trùng nhau; song song cần thêm $b \neq b'$.`,
        },
        {
          slug: 'he-so-goc-la-b',
          label: 'Lấy hệ số tự do làm hệ số góc',
          wrongExample: r`Hệ số góc của đường thẳng $y = 3 - 2x$ là $3$`,
          tip: r`Hệ số góc là hệ số của $x$: $a = -2$.`,
        },
      ],
    },
  ],
}
