import type { TopicDef } from '../../types'

const r = String.raw

/** Tận dụng chủ đề “l9-hpt” của bản thử. */
export const hePhuongTrinh: TopicDef = {
  slug: 'he-phuong-trinh',
  title: 'Phương trình và hệ hai phương trình bậc nhất hai ẩn',
  skills: [
    {
      slug: 'nghiem-pt-hai-an',
      title: 'Kiểm tra và tìm nghiệm của phương trình bậc nhất hai ẩn',
      description: r`Kiểm tra cặp số $(x_0; y_0)$ có là nghiệm của $ax + by = c$ không; biết phương trình có vô số nghiệm và tìm thêm nghiệm bằng cách chọn $x$ rồi tính $y$.`,
      examplePattern: r`Cặp số $(1; -2)$ có là nghiệm của phương trình $3x - y = 5$ không? Tìm thêm hai nghiệm khác.`,
      errors: [
        {
          slug: 'thay-nguoc',
          label: 'Thay ngược hoành độ và tung độ',
          wrongExample: r`Thay $x = -2$, $y = 1$: $3 \cdot (-2) - 1 = -7 \neq 5$ nên $(1; -2)$ không là nghiệm`,
          tip: r`$(1; -2)$ nghĩa là $x = 1$, $y = -2$: $3 \cdot 1 - (-2) = 5$ nên là nghiệm.`,
        },
        {
          slug: 'chi-mot-nghiem',
          label: 'Cho rằng phương trình bậc nhất hai ẩn chỉ có một nghiệm',
          wrongExample: r`Phương trình $3x - y = 5$ chỉ có một nghiệm là $(1; -2)$`,
          tip: r`Chọn $x$ tùy ý rồi tính $y = 3x - 5$: $(0; -5)$, $(2; 1)$… phương trình có vô số nghiệm.`,
        },
      ],
    },
    {
      slug: 'kiem-tra-nghiem-he',
      title: 'Kiểm tra một cặp số có là nghiệm của hệ không',
      description: r`Thay cặp số vào cả hai phương trình; là nghiệm của hệ khi thỏa mãn đồng thời cả hai.`,
      examplePattern: r`Cặp số $(2; 1)$ có là nghiệm của hệ $\begin{cases} x + y = 3 \\ 2x - y = 4 \end{cases}$ không?`,
      errors: [
        {
          slug: 'chi-thu-mot-phuong-trinh',
          label: 'Chỉ thử một phương trình của hệ',
          wrongExample: r`$2 + 1 = 3$ nên $(2; 1)$ là nghiệm của hệ`,
          tip: r`Phải thỏa cả hai phương trình: $2 \cdot 2 - 1 = 3 \neq 4$ nên $(2; 1)$ không là nghiệm của hệ.`,
        },
        {
          slug: 'nhan-sai-thu-tu-cap',
          label: 'Hiểu sai thứ tự trong cặp số',
          wrongExample: r`Với cặp $(2; 1)$ thay $x = 1$, $y = 2$ vào hệ`,
          tip: r`Số đứng trước là $x$, đứng sau là $y$: $x = 2$, $y = 1$.`,
        },
      ],
    },
    {
      slug: 'phuong-phap-the',
      title: 'Giải hệ phương trình bằng phương pháp thế',
      description: r`Rút một ẩn từ một phương trình, thế vào phương trình còn lại để được phương trình một ẩn, giải rồi tìm ẩn kia.`,
      examplePattern: r`Giải hệ $\begin{cases} x - 2y = 1 \\ 3x + y = 10 \end{cases}$ bằng phương pháp thế.`,
      errors: [
        {
          slug: 'rut-an-sai-dau',
          label: 'Quên đổi dấu khi rút ẩn',
          wrongExample: r`$x - 2y = 1 \Rightarrow x = 1 - 2y$`,
          tip: r`Chuyển $-2y$ sang vế phải phải đổi dấu: $x = 1 + 2y$.`,
        },
        {
          slug: 'quen-tim-an-con-lai',
          label: 'Tìm xong một ẩn rồi quên tìm ẩn còn lại',
          wrongExample: r`Tìm được $y = 1$ rồi kết luận hệ có nghiệm $y = 1$`,
          tip: r`Thế $y = 1$ vào $x = 1 + 2y$ được $x = 3$; nghiệm của hệ là cặp $(3; 1)$.`,
        },
        {
          slug: 'the-vao-chinh-no',
          label: 'Thế ngược vào chính phương trình vừa rút ẩn',
          wrongExample: r`Thế $x = 1 + 2y$ vào $x - 2y = 1$ được $1 = 1$`,
          tip: r`Phải thế vào phương trình còn lại: $3(1 + 2y) + y = 10$.`,
        },
      ],
    },
    {
      slug: 'phuong-phap-cong',
      title: 'Giải hệ phương trình bằng phương pháp cộng đại số',
      description: r`Khi hệ số của một ẩn bằng nhau hoặc đối nhau, trừ hoặc cộng vế theo vế để khử ẩn đó.`,
      examplePattern: r`Giải hệ $\begin{cases} 2x + 3y = 7 \\ 2x - y = 3 \end{cases}$ bằng phương pháp cộng đại số.`,
      errors: [
        {
          slug: 'tru-sai-dau',
          label: 'Sai dấu khi trừ hai phương trình vế theo vế',
          wrongExample: r`$(2x + 3y) - (2x - y) = 2y$`,
          tip: r`Đặt ngoặc cho phương trình bị trừ rồi đổi dấu: $3y - (-y) = 4y$, nên $4y = 4$, $y = 1$.`,
        },
        {
          slug: 'cong-khi-can-tru',
          label: 'Cộng vế theo vế khi hệ số của ẩn bằng nhau',
          wrongExample: r`Cộng vế theo vế: $4x + 2y = 10$`,
          tip: r`Hệ số của $x$ bằng nhau (cùng là $2$) thì trừ để khử $x$; hệ số đối nhau mới cộng.`,
        },
      ],
    },
    {
      slug: 'nhan-he-so',
      title: 'Giải hệ cần nhân thêm hệ số trước khi cộng đại số',
      description: r`Nhân hai vế của mỗi phương trình với số thích hợp để hệ số của một ẩn bằng nhau hoặc đối nhau, rồi cộng (trừ) vế theo vế.`,
      examplePattern: r`Giải hệ $\begin{cases} 3x + 2y = 8 \\ 2x - 5y = -1 \end{cases}$.`,
      errors: [
        {
          slug: 'nhan-mot-ve',
          label: 'Nhân một vế mà quên nhân vế còn lại',
          wrongExample: r`Nhân phương trình thứ nhất với $2$: $6x + 4y = 8$`,
          tip: r`Nhân cả hai vế với cùng một số: $6x + 4y = 16$.`,
        },
        {
          slug: 'chon-so-nhan-sai',
          label: 'Chọn số nhân không làm hệ số bằng nhau',
          wrongExample: r`Nhân cả hai phương trình với $2$ để khử $x$: $6x + 4y = 16$ và $4x - 10y = -2$`,
          tip: r`Nhân phương trình đầu với $2$, phương trình sau với $3$ để cùng có $6x$, rồi trừ được $19y = 19$.`,
        },
      ],
    },
    {
      slug: 'so-nghiem',
      title: 'Nhận biết hệ vô nghiệm hoặc có vô số nghiệm',
      description: r`Khi khử ẩn được $0x = c$: nếu $c \neq 0$ thì hệ vô nghiệm, nếu $c = 0$ thì hệ có vô số nghiệm.`,
      examplePattern: r`Giải hệ $\begin{cases} x - 2y = 3 \\ -2x + 4y = 1 \end{cases}$.`,
      errors: [
        {
          slug: 'ket-luan-x-bang-0',
          label: 'Từ 0x = c kết luận x = 0',
          wrongExample: r`Cộng được $0x = 7$ nên $x = 0$`,
          tip: r`Không có $x$ nào làm $0 \cdot x = 7$: hệ vô nghiệm.`,
        },
        {
          slug: 'vo-so-thanh-vo-nghiem',
          label: 'Nhầm hệ có vô số nghiệm thành vô nghiệm',
          wrongExample: r`Được $0x = 0$ nên hệ vô nghiệm`,
          tip: r`$0x = 0$ đúng với mọi $x$: hai phương trình tương đương nên hệ có vô số nghiệm.`,
        },
      ],
    },
    {
      slug: 'lap-he',
      title: 'Giải bài toán bằng cách lập hệ phương trình',
      description: r`Chọn hai ẩn kèm đơn vị và điều kiện, lập hai phương trình từ hai dữ kiện, giải hệ, đối chiếu điều kiện rồi trả lời.`,
      examplePattern: r`Mua $5$ quyển vở và $3$ cây bút hết $49\,000$ đồng; mua $2$ quyển vở và $4$ cây bút hết $28\,000$ đồng. Tính giá mỗi quyển vở, mỗi cây bút.`,
      errors: [
        {
          slug: 'ghep-sai-du-kien',
          label: 'Lập hệ sai khi đọc bài toán có lời văn',
          wrongExample: r`$5x + 3y = 28\,000$ và $2x + 4y = 49\,000$`,
          tip: r`Gọi ẩn, đơn vị, điều kiện trước; đọc từng dữ kiện và ghép đúng số tiền: $5x + 3y = 49\,000$, $2x + 4y = 28\,000$.`,
        },
        {
          slug: 'khong-doi-chieu-dieu-kien',
          label: 'Không đối chiếu nghiệm với điều kiện của ẩn',
          wrongExample: r`Giải ra giá một cây bút là $-3\,000$ đồng và vẫn kết luận`,
          tip: r`Giá tiền phải dương; nghiệm âm là dấu hiệu lập hệ hoặc tính sai, cần kiểm tra lại.`,
        },
      ],
    },
  ],
}
