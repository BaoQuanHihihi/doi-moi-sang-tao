import type { TopicDef } from '../../types'

const r = String.raw

export const soTuNhien: TopicDef = {
  slug: 'so-tu-nhien',
  title: 'Số tự nhiên và các phép tính',
  skills: [
    {
      slug: 'gia-tri-chu-so',
      title: 'Xác định giá trị của chữ số theo hàng',
      description: r`Phân biệt chữ số và giá trị của chữ số theo vị trí; viết số dưới dạng tổng giá trị các chữ số (cấu tạo thập phân).`,
      examplePattern: r`Trong số $35\,207$, chữ số $5$ có giá trị bằng bao nhiêu? Viết $\overline{abc}$ dưới dạng tổng.`,
      errors: [
        {
          slug: 'nham-chu-so-va-gia-tri',
          label: 'Trả lời chữ số thay vì giá trị của chữ số',
          wrongExample: r`Trong $35\,207$, chữ số $5$ có giá trị là $5$`,
          tip: r`Kẻ bảng hàng (chục nghìn, nghìn, trăm, chục, đơn vị); chữ số $5$ ở hàng nghìn nên có giá trị $5\,000$.`,
        },
        {
          slug: 'cau-tao-so-sai',
          label: 'Viết số có hai chữ số thành tổng hoặc tích các chữ số',
          wrongExample: r`$\overline{ab} = a + b$`,
          tip: r`Chữ số $a$ ở hàng chục nên đáng giá gấp $10$ lần: $\overline{ab} = 10a + b$; thử với $47 = 40 + 7$.`,
        },
      ],
    },
    {
      slug: 'so-la-ma',
      title: 'Đọc và viết số La Mã đến 30',
      description: r`Đọc, viết số La Mã không quá $30$ bằng các kí tự I, V, X theo quy tắc ghép và trừ.`,
      examplePattern: r`Viết các số $19$ và $24$ bằng số La Mã; đọc số $\mathrm{XIV}$.`,
      errors: [
        {
          slug: 'lap-qua-ba-lan',
          label: 'Viết một kí tự lặp quá ba lần liền nhau',
          wrongExample: r`$4 = \mathrm{IIII}$, $9 = \mathrm{VIIII}$`,
          tip: r`Không viết quá ba kí tự giống nhau liền nhau: $4 = \mathrm{IV}$, $9 = \mathrm{IX}$.`,
        },
        {
          slug: 'cong-thay-vi-tru',
          label: 'Cộng kí tự nhỏ đứng trước kí tự lớn (đáng lẽ phải trừ)',
          wrongExample: r`$\mathrm{XIV} = 10 + 1 + 5 = 16$`,
          tip: r`I đứng ngay trước V thì lấy V trừ I: $\mathrm{IV} = 4$, nên $\mathrm{XIV} = 10 + 4 = 14$.`,
        },
      ],
    },
    {
      slug: 'tinh-nhanh',
      title: 'Tính nhanh bằng tính chất của phép cộng và phép nhân',
      description: r`Dùng tính chất giao hoán, kết hợp, phân phối của phép nhân đối với phép cộng (và phép trừ) để tính nhanh.`,
      examplePattern: r`Tính nhanh: $25 \cdot 37 \cdot 4$; $47 \cdot 36 + 47 \cdot 64$.`,
      errors: [
        {
          slug: 'phan-phoi-thieu',
          label: 'Nhân phân phối chỉ vào một số hạng',
          wrongExample: r`$47 \cdot (36 + 64) = 47 \cdot 36 + 64$`,
          tip: r`Thừa số chung nhân với từng số hạng trong ngoặc: vẽ hai mũi tên từ $47$ tới $36$ và tới $64$.`,
        },
        {
          slug: 'ket-hop-phep-tru',
          label: 'Nhóm số hạng làm đổi dấu phép trừ',
          wrongExample: r`$100 - 30 + 20 = 100 - (30 + 20) = 50$`,
          tip: r`Phép trừ không có tính chất kết hợp; tính lần lượt từ trái sang phải: $70 + 20 = 90$.`,
        },
      ],
    },
    {
      slug: 'chia-co-du',
      title: 'Thực hiện phép chia có dư',
      description: r`Tìm thương và số dư, viết $a = b \cdot q + r$ với $0 \leq r < b$; tìm số bị chia khi biết số chia, thương, số dư.`,
      examplePattern: r`Tìm thương và số dư khi chia $257$ cho $12$ rồi viết dưới dạng $a = b \cdot q + r$.`,
      errors: [
        {
          slug: 'du-lon-hon-so-chia',
          label: 'Số dư lớn hơn hoặc bằng số chia',
          wrongExample: r`$257 = 12 \cdot 20 + 17$`,
          tip: r`Số dư luôn nhỏ hơn số chia; $17 \geq 12$ nên thương còn tăng được: $257 = 12 \cdot 21 + 5$.`,
        },
        {
          slug: 'quen-cong-so-du',
          label: 'Quên cộng số dư khi tìm số bị chia',
          wrongExample: r`Số chia cho $8$ được thương $15$, dư $3$ là $8 \cdot 15 = 120$`,
          tip: r`Số bị chia = số chia × thương + số dư: $8 \cdot 15 + 3 = 123$; chia lại để kiểm tra.`,
        },
      ],
    },
    {
      slug: 'thu-tu-thuc-hien',
      title: 'Tính giá trị biểu thức theo đúng thứ tự thực hiện phép tính',
      description: r`Tính biểu thức có cộng, trừ, nhân, chia và dấu ngoặc: ngoặc tròn → vuông → nhọn; nhân chia trước, cộng trừ sau; cùng cấp thì từ trái sang phải.`,
      examplePattern: r`Tính $120 : [60 - (5 \cdot 4 + 10)]$.`,
      errors: [
        {
          slug: 'cong-truoc-nhan',
          label: 'Tính từ trái sang phải mà không ưu tiên nhân, chia',
          wrongExample: r`$20 + 5 \cdot 4 = 25 \cdot 4 = 100$`,
          tip: r`Khoanh tròn phép nhân, chia và làm trước: $20 + 20 = 40$.`,
        },
        {
          slug: 'nhan-truoc-chia',
          label: 'Với dãy nhân, chia liên tiếp lại làm phép nhân trước',
          wrongExample: r`$48 : 4 \cdot 2 = 48 : 8 = 6$`,
          tip: r`Nhân và chia ngang cấp, làm lần lượt từ trái sang phải: $48 : 4 = 12$, rồi $12 \cdot 2 = 24$.`,
        },
      ],
    },
    {
      slug: 'tim-x',
      title: 'Tìm số chưa biết trong phép tính',
      description: r`Tìm thành phần chưa biết của phép cộng, trừ, nhân, chia, kể cả biểu thức cần gỡ hai bước.`,
      examplePattern: r`Tìm số tự nhiên $x$, biết $(x - 25) : 5 = 12$.`,
      errors: [
        {
          slug: 'nham-thanh-phan',
          label: 'Nhầm cách tìm số bị trừ với cách tìm số trừ',
          wrongExample: r`$x - 25 = 60 \Rightarrow x = 60 - 25 = 35$`,
          tip: r`Hỏi em $x$ đang là số bị trừ hay số trừ; số bị trừ = hiệu + số trừ: $x = 60 + 25 = 85$.`,
        },
        {
          slug: 'go-sai-phep-chia',
          label: 'Gỡ phép chia bằng phép chia thay vì phép nhân',
          wrongExample: r`$(x - 25) : 5 = 12 \Rightarrow x - 25 = 12 : 5$`,
          tip: r`Số bị chia = thương × số chia: $x - 25 = 12 \cdot 5 = 60$, rồi mới tìm $x$.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế với bốn phép tính số tự nhiên',
      description: r`Đọc đề, chọn phép tính phù hợp, xử lí phần dư theo ý nghĩa thực tế và trình bày lời giải.`,
      examplePattern: r`Có $1\,250$ học sinh đi tham quan, mỗi xe chở được $45$ người. Cần ít nhất bao nhiêu xe?`,
      errors: [
        {
          slug: 'bo-qua-phan-du',
          label: 'Lấy thương mà không xét ý nghĩa của phần dư',
          wrongExample: r`$1\,250 : 45 = 27$ (dư $35$) nên cần $27$ xe`,
          tip: r`Còn $35$ bạn chưa có chỗ: hỏi em các bạn đó đi bằng gì? Cần thêm $1$ xe, tức $28$ xe.`,
        },
        {
          slug: 'chon-sai-phep-tinh',
          label: 'Chọn sai phép tính vì đọc lướt đề',
          wrongExample: r`Mỗi hộp có $12$ bút, có tất cả $96$ bút nên số hộp là $96 \cdot 12$`,
          tip: r`Cho em tóm tắt bằng sơ đồ: biết tổng và mỗi phần, tìm số phần thì dùng phép chia, $96 : 12 = 8$ hộp.`,
        },
      ],
    },
  ],
}
