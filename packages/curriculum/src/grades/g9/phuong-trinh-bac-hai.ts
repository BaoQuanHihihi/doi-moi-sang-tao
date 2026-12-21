import type { TopicDef } from '../../types'

const r = String.raw

export const phuongTrinhBacHai: TopicDef = {
  slug: 'phuong-trinh-bac-hai',
  title: 'Phương trình bậc hai một ẩn và định lí Viète',
  skills: [
    {
      slug: 'phuong-trinh-khuyet',
      title: 'Giải phương trình bậc hai khuyết b hoặc khuyết c',
      description: r`Giải $ax^2 + c = 0$ bằng cách đưa về $x^2 = -\frac{c}{a}$; giải $ax^2 + bx = 0$ bằng cách đặt nhân tử chung $x(ax + b) = 0$.`,
      examplePattern: r`Giải các phương trình $2x^2 - 8 = 0$ và $3x^2 + 5x = 0$.`,
      errors: [
        {
          slug: 'thieu-nghiem-am',
          label: 'Bỏ sót nghiệm âm',
          wrongExample: r`$2x^2 = 8 \Rightarrow x = 2$`,
          tip: r`$x^2 = 4$ nên $x = 2$ hoặc $x = -2$.`,
        },
        {
          slug: 'chia-cho-x',
          label: 'Chia hai vế cho x làm mất nghiệm',
          wrongExample: r`$3x^2 + 5x = 0 \Rightarrow 3x + 5 = 0 \Rightarrow x = -\frac{5}{3}$`,
          tip: r`Đặt nhân tử chung: $x(3x + 5) = 0$, còn nghiệm $x = 0$.`,
        },
      ],
    },
    {
      slug: 'cong-thuc-nghiem',
      title: 'Giải phương trình bậc hai bằng công thức nghiệm',
      description: r`Xác định đúng $a$, $b$, $c$, tính $\Delta = b^2 - 4ac$, xét dấu $\Delta$ và dùng $x = \frac{-b \pm \sqrt{\Delta}}{2a}$.`,
      examplePattern: r`Giải phương trình $2x^2 - 5x + 2 = 0$.`,
      errors: [
        {
          slug: 'he-so-theo-thu-tu-viet',
          label: 'Xác định hệ số theo thứ tự viết thay vì theo bậc',
          wrongExample: r`$3x - 2x^2 + 5 = 0$ có $a = 3$, $b = -2$, $c = 5$`,
          tip: r`$a$ là hệ số của $x^2$: $a = -2$, $b = 3$, $c = 5$; nên sắp xếp lại trước khi giải.`,
        },
        {
          slug: 'delta-sai-dau-b',
          label: 'Bình phương b âm ra số âm',
          wrongExample: r`$\Delta = -5^2 - 4 \cdot 2 \cdot 2 = -41$`,
          tip: r`$b^2 = (-5)^2 = 25$: $\Delta = 25 - 16 = 9$.`,
        },
        {
          slug: 'quen-dau-tru-b',
          label: 'Quên dấu trừ trước b trong công thức nghiệm',
          wrongExample: r`$x = \frac{-5 \pm 3}{4}$`,
          tip: r`Công thức là $\frac{-b \pm \sqrt{\Delta}}{2a}$; với $b = -5$ thì $-b = 5$: $x = 2$ hoặc $x = \frac{1}{2}$.`,
        },
      ],
    },
    {
      slug: 'cong-thuc-thu-gon',
      title: 'Giải phương trình bậc hai bằng công thức nghiệm thu gọn',
      description: r`Khi $b = 2b'$, tính $\Delta' = b'^2 - ac$ và dùng $x = \frac{-b' \pm \sqrt{\Delta'}}{a}$.`,
      examplePattern: r`Giải phương trình $x^2 - 6x + 5 = 0$ bằng công thức nghiệm thu gọn.`,
      errors: [
        {
          slug: 'b-phay-sai',
          label: 'Lấy b thay cho b′',
          wrongExample: r`$b' = -6$, $\Delta' = 36 - 5 = 31$`,
          tip: r`$b' = \frac{b}{2} = -3$: $\Delta' = 9 - 5 = 4$.`,
        },
        {
          slug: 'chia-2a',
          label: 'Chia cho 2a trong công thức thu gọn',
          wrongExample: r`$x = \frac{3 \pm 2}{2}$`,
          tip: r`Công thức thu gọn chia cho $a$: $x = \frac{3 \pm 2}{1}$, được $x = 5$ hoặc $x = 1$.`,
        },
      ],
    },
    {
      slug: 'so-nghiem-tham-so',
      title: 'Xét số nghiệm của phương trình bậc hai theo tham số',
      description: r`Dùng dấu của $\Delta$ (hoặc $\Delta'$): dương thì hai nghiệm phân biệt, bằng $0$ thì nghiệm kép, âm thì vô nghiệm; tìm tham số thỏa điều kiện.`,
      examplePattern: r`Tìm $m$ để phương trình $x^2 - 4x + m = 0$ có hai nghiệm phân biệt.`,
      errors: [
        {
          slug: 'lay-ca-dau-bang',
          label: 'Lấy cả trường hợp Δ bằng 0 cho hai nghiệm phân biệt',
          wrongExample: r`Hai nghiệm phân biệt khi $\Delta' = 4 - m \geq 0$`,
          tip: r`$\Delta' = 0$ cho nghiệm kép; hai nghiệm phân biệt cần $\Delta' > 0$, tức $m < 4$.`,
        },
        {
          slug: 'giai-bpt-sai-chieu',
          label: 'Giải bất phương trình theo tham số sai chiều',
          wrongExample: r`$4 - m > 0 \Rightarrow m > 4$`,
          tip: r`$-m > -4$, nhân hai vế với $-1$ phải đổi chiều: $m < 4$.`,
        },
      ],
    },
    {
      slug: 'dinh-li-viete',
      title: 'Dùng định lí Viète tính biểu thức của hai nghiệm',
      description: r`Khi phương trình có nghiệm: $x_1 + x_2 = -\frac{b}{a}$, $x_1 x_2 = \frac{c}{a}$; biến đổi biểu thức đối xứng như $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$.`,
      examplePattern: r`Không giải phương trình, tính tổng, tích hai nghiệm và $x_1^2 + x_2^2$ của $2x^2 - 7x + 3 = 0$.`,
      errors: [
        {
          slug: 'sai-dau-tong',
          label: 'Quên dấu trừ trong công thức tổng',
          wrongExample: r`$x_1 + x_2 = \frac{b}{a} = -\frac{7}{2}$`,
          tip: r`$x_1 + x_2 = -\frac{b}{a} = \frac{7}{2}$; tích $x_1 x_2 = \frac{c}{a} = \frac{3}{2}$.`,
        },
        {
          slug: 'khong-kiem-tra-co-nghiem',
          label: 'Dùng Viète khi phương trình vô nghiệm',
          wrongExample: r`$x^2 + x + 5 = 0$ có $x_1 + x_2 = -1$ và $x_1 x_2 = 5$`,
          tip: r`Kiểm tra trước: $\Delta = 1 - 20 < 0$ nên phương trình vô nghiệm, không dùng được Viète.`,
        },
        {
          slug: 'binh-phuong-tong',
          label: 'Cho tổng bình phương bằng bình phương của tổng',
          wrongExample: r`$x_1^2 + x_2^2 = (x_1 + x_2)^2 = \frac{49}{4}$`,
          tip: r`$(x_1 + x_2)^2 = x_1^2 + 2x_1x_2 + x_2^2$ nên $x_1^2 + x_2^2 = \frac{49}{4} - 3 = \frac{37}{4}$.`,
        },
      ],
    },
    {
      slug: 'nham-nghiem',
      title: 'Nhẩm nghiệm phương trình bậc hai',
      description: r`Nếu $a + b + c = 0$ thì phương trình có nghiệm $x_1 = 1$, $x_2 = \frac{c}{a}$; nếu $a - b + c = 0$ thì có nghiệm $x_1 = -1$, $x_2 = -\frac{c}{a}$.`,
      examplePattern: r`Nhẩm nghiệm của các phương trình $3x^2 - 5x + 2 = 0$ và $x^2 + 6x + 5 = 0$.`,
      errors: [
        {
          slug: 'nghiem-thu-hai-sai',
          label: 'Lấy a chia c làm nghiệm thứ hai',
          wrongExample: r`$a + b + c = 0$ nên $x_1 = 1$, $x_2 = \frac{a}{c} = \frac{3}{2}$`,
          tip: r`Nghiệm thứ hai là $\frac{c}{a} = \frac{2}{3}$ (tích hai nghiệm bằng $\frac{c}{a}$).`,
        },
        {
          slug: 'bo-sot-truong-hop',
          label: 'Chỉ thử a + b + c mà quên thử a − b + c',
          wrongExample: r`$x^2 + 6x + 5 = 0$ có $a + b + c = 12 \neq 0$ nên không nhẩm được`,
          tip: r`Thử $a - b + c = 1 - 6 + 5 = 0$: nghiệm $x_1 = -1$, $x_2 = -\frac{c}{a} = -5$.`,
        },
      ],
    },
    {
      slug: 'tim-hai-so',
      title: 'Tìm hai số biết tổng và tích',
      description: r`Hai số có tổng $S$, tích $P$ là nghiệm của $X^2 - SX + P = 0$ (điều kiện $S^2 - 4P \geq 0$).`,
      examplePattern: r`Tìm hai số biết tổng của chúng bằng $7$ và tích bằng $12$.`,
      errors: [
        {
          slug: 'sai-dau-phuong-trinh',
          label: 'Lập sai dấu phương trình',
          wrongExample: r`Hai số là nghiệm của $X^2 + 7X + 12 = 0$`,
          tip: r`Phương trình là $X^2 - SX + P = 0$: $X^2 - 7X + 12 = 0$, hai số là $3$ và $4$.`,
        },
        {
          slug: 'quen-dieu-kien-ton-tai',
          label: 'Không kiểm tra điều kiện tồn tại hai số',
          wrongExample: r`Hai số có tổng $2$, tích $5$ là nghiệm của $X^2 - 2X + 5 = 0$`,
          tip: r`Kiểm tra $S^2 - 4P = 4 - 20 < 0$: phương trình vô nghiệm nên không có hai số như vậy.`,
        },
      ],
    },
    {
      slug: 'lap-phuong-trinh',
      title: 'Giải bài toán bằng cách lập phương trình bậc hai',
      description: r`Chọn ẩn và điều kiện, lập phương trình bậc hai từ dữ kiện (diện tích, chuyển động, năng suất), giải và loại nghiệm không thỏa điều kiện.`,
      examplePattern: r`Một mảnh vườn hình chữ nhật có chiều dài hơn chiều rộng $5$ m và diện tích $84 \text{ m}^2$. Tính các kích thước của mảnh vườn.`,
      errors: [
        {
          slug: 'khong-loai-nghiem-am',
          label: 'Không loại nghiệm không thỏa điều kiện',
          wrongExample: r`Chiều rộng là $7$ m hoặc $-12$ m`,
          tip: r`Chiều rộng phải dương ($x > 0$): loại $-12$, chiều rộng $7$ m, chiều dài $12$ m.`,
        },
        {
          slug: 'lap-sai-quan-he',
          label: 'Dùng tổng thay cho tích khi lập phương trình diện tích',
          wrongExample: r`$x + (x + 5) = 84$`,
          tip: r`Diện tích là tích hai kích thước: $x(x + 5) = 84$.`,
        },
      ],
    },
  ],
}
