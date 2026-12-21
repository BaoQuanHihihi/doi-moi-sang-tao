import type { TopicDef } from '../../types'

const r = String.raw

export const hamSoBacHai: TopicDef = {
  slug: 'ham-so-bac-hai',
  title: 'Hàm số y = ax² (a ≠ 0) và đồ thị',
  skills: [
    {
      slug: 'tinh-gia-tri',
      title: 'Tính giá trị của hàm số y = ax² và tìm x khi biết y',
      description: r`Thay $x$ vào $y = ax^2$ để tính $y$; ngược lại, giải $ax^2 = y_0$ để tìm $x$ (có thể có hai giá trị đối nhau).`,
      examplePattern: r`Cho hàm số $y = -2x^2$. Tính $y$ khi $x = -3$; tìm $x$ khi $y = -8$.`,
      errors: [
        {
          slug: 'binh-phuong-ca-he-so',
          label: 'Bình phương cả hệ số a',
          wrongExample: r`Khi $x = -3$: $y = (-2 \cdot (-3))^2 = 36$`,
          tip: r`Chỉ bình phương $x$: $y = -2 \cdot (-3)^2 = -2 \cdot 9 = -18$.`,
        },
        {
          slug: 'thieu-gia-tri-am',
          label: 'Bỏ sót giá trị âm của x',
          wrongExample: r`$-2x^2 = -8 \Rightarrow x = 2$`,
          tip: r`$x^2 = 4$ nên $x = 2$ hoặc $x = -2$.`,
        },
      ],
    },
    {
      slug: 'diem-thuoc-do-thi',
      title: 'Kiểm tra điểm thuộc đồ thị và tìm hệ số a',
      description: r`Điểm $M(x_0; y_0)$ thuộc đồ thị $y = ax^2$ khi $y_0 = a x_0^2$; dùng để tìm $a$ khi biết một điểm thuộc đồ thị.`,
      examplePattern: r`Tìm $a$ biết đồ thị hàm số $y = ax^2$ đi qua điểm $A(2; -4)$.`,
      errors: [
        {
          slug: 'thay-nguoc-toa-do',
          label: 'Thay ngược hoành độ và tung độ',
          wrongExample: r`$2 = a \cdot (-4)^2 \Rightarrow a = \frac{1}{8}$`,
          tip: r`$A(2; -4)$ có $x = 2$, $y = -4$: $-4 = a \cdot 2^2$, nên $a = -1$.`,
        },
        {
          slug: 'quen-binh-phuong-x',
          label: 'Quên bình phương hoành độ',
          wrongExample: r`$-4 = a \cdot 2 \Rightarrow a = -2$`,
          tip: r`$y = ax^2$ nên $-4 = a \cdot 2^2 = 4a$, $a = -1$.`,
        },
      ],
    },
    {
      slug: 'tinh-chat-do-thi',
      title: 'Nhận biết tính chất đồ thị của hàm số y = ax²',
      description: r`Đồ thị là parabol đỉnh $O$, nhận trục tung làm trục đối xứng; $a > 0$ thì nằm phía trên trục hoành ($O$ là điểm thấp nhất), $a < 0$ thì nằm phía dưới ($O$ là điểm cao nhất).`,
      examplePattern: r`Đồ thị hàm số $y = -\frac{1}{2}x^2$ nằm phía trên hay phía dưới trục hoành? Điểm nào là điểm cao nhất của đồ thị?`,
      errors: [
        {
          slug: 'a-am-nam-tren',
          label: 'Cho đồ thị với a âm nằm phía trên trục hoành',
          wrongExample: r`Đồ thị $y = -\frac{1}{2}x^2$ nằm phía trên trục hoành`,
          tip: r`$a < 0$ nên $y \leq 0$ với mọi $x$: đồ thị nằm phía dưới trục hoành, $O$ là điểm cao nhất.`,
        },
        {
          slug: 'doi-xung-truc-hoanh',
          label: 'Cho rằng đồ thị đối xứng qua trục hoành',
          wrongExample: r`Đồ thị $y = ax^2$ nhận trục hoành làm trục đối xứng`,
          tip: r`$x$ và $-x$ cho cùng giá trị $y$ nên đồ thị đối xứng qua trục tung.`,
        },
      ],
    },
    {
      slug: 've-do-thi',
      title: 'Lập bảng giá trị và vẽ đồ thị hàm số y = ax²',
      description: r`Lập bảng giá trị với các giá trị $x$ đối xứng quanh $0$, biểu diễn các điểm và nối thành đường cong parabol.`,
      examplePattern: r`Vẽ đồ thị hàm số $y = x^2$ bằng bảng giá trị với $x = -2; -1; 0; 1; 2$.`,
      errors: [
        {
          slug: 'binh-phuong-so-am-am',
          label: 'Bình phương số âm ra số âm khi lập bảng',
          wrongExample: r`Với $x = -2$ thì $y = -4$`,
          tip: r`$(-2)^2 = 4$: điểm $(-2; 4)$, đối xứng với $(2; 4)$ qua trục tung.`,
        },
        {
          slug: 'noi-gap-khuc',
          label: 'Nối các điểm bằng đoạn thẳng gấp khúc',
          wrongExample: r`Nối $(-2; 4)$, $(-1; 1)$, $(0; 0)$, $(1; 1)$, $(2; 4)$ bằng các đoạn thẳng`,
          tip: r`Đồ thị là đường cong parabol trơn, đáy tròn tại $O$; vẽ đường cong đi qua các điểm.`,
        },
      ],
    },
  ],
}
